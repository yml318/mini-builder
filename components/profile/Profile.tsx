"use client";

import { useEffect, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Heading from "@tiptap/extension-heading";
import Placeholder from "@tiptap/extension-placeholder";
import { createClient } from "@/lib/supabase/client";

export default function Profile({ username }: { username: string }) {
  const supabase = createClient();
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">(
    "idle"
  );
  const [err, setErr] = useState<string | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bold: false,
        italic: false,
        strike: false,
        code: false,
        blockquote: false,
        bulletList: false,
        orderedList: false,
        codeBlock: false,
      }),
      Heading.configure({ levels: [1] }),
      Placeholder.configure({ placeholder: "Page title…" }),
    ],
    editorProps: {
      attributes: {
        class: "ProseMirror text-3xl font-bold outline-none w-full h-full p-3", // fill container
      },
    },
    immediatelyRender: false,

    onUpdate: ({ editor }) => {
      const t =
        editor
          .getJSON()
          ?.content?.find((n: any) => n.type === "heading")
          ?.content?.map((c: any) => c.text)
          .join(" ") ?? "";
      setTitle(t);
    },
    /* 
    TODO:
    Debounce save
    */
  });

  const [title, setTitle] = useState("");
  const [userID, setUserID] = useState<string | null>(null);
  const [isOwner, setOwner] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const getData = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from("profiles")
      .select("id")
      .eq("username", username)
      .limit(1);
    if (error) {
      return;
    }
    if (data[0]?.id) {
      setUserID(data[0]?.id);
      if (user?.id === data[0]?.id) {
        setOwner(true);
      }
    } else {
      setNotFound(true);
    }
  };

  const getTitle = async () => {
    if (userID) {
      const { data, error } = await supabase
        .from("pages")
        .select("title")
        .eq("user_id", userID)
        .limit(1);
      if (error) {
        return;
      }
      if (data[0]?.title && isOwner) {
        setTitle(data[0]?.title);
        if (editor) {
          editor.commands.setContent({
            type: "doc",
            content: [
              {
                type: "heading",
                attrs: {},
                content: [
                  {
                    type: "text",
                    text: data[0]?.title,
                  },
                ],
              },
            ],
          });
        }
      } else if (data[0]?.title) {
        setTitle(data[0]?.title);
      } else if (isOwner) {
        setTitle("Untitled");
        if (editor) {
          editor.commands.setContent({
            type: "doc",
            content: [
              {
                type: "heading",
                attrs: {},
                content: [
                  {
                    type: "text",
                    text: "Untitled",
                  },
                ],
              },
            ],
          });
        }
      } else {
        setNotFound(true);
      }
    }
  };

  const saveTitle = async () => {
    if (!editor) return;
    setStatus("saving");
    const { error } = await supabase
      .from("pages")
      .upsert({ title, user_id: userID }, { onConflict: "user_id" });
    if (error) {
      setStatus("error");
      setErr(error.message);
      return;
    }
    setStatus("saved");
    setTimeout(() => setStatus("idle"), 800);
  };

  useEffect(() => {
    getTitle();
  }, [userID]);

  useEffect(() => {
    getData();
  }, []);

  if (!editor) return null;

  return (
    <>
      {notFound ? (
        <div className="flex-1 w-full max-w-[1200px] flex items-center justify-center px-4 gap-8">
          <span className="text-3xl font-bold">Profile Not Found</span>
        </div>
      ) : (
        <div className="flex-1 w-full max-w-[1200px] flex items-start justify-center px-4 gap-8">
          <div className="w-full">
            <h1 className="text-3xl font-bold">{title}</h1>
          </div>
          {isOwner && (
            <div className="w-full">
              <div className="rounded-lg border border-gray-300 bg-white">
                <EditorContent editor={editor} />
              </div>
              <div className="mt-2 h-4 text-xs text-gray-500">
                {status === "saving" && "Saving…"}
                {status === "saved" && "Saved"}
                {status === "error" && (
                  <span className="text-red-600">{err}</span>
                )}
              </div>
              <button
                className="mt-2 rounded-lg border border-gray-300 bg-white px-4 py-2"
                onClick={saveTitle}
              >
                Save
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
