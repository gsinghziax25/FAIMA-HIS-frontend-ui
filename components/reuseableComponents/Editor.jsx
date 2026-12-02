"use client"

import { useEditor, EditorContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Underline from "@tiptap/extension-underline"
import Image from "@tiptap/extension-image"
import Link from "@tiptap/extension-link"
import Placeholder from "@tiptap/extension-placeholder"
import { useEffect } from "react"
import { useT } from "@/lib/i18n/useT"

import {
    Bold,
    Italic,
    Underline as UnderlineIcon,
    Heading1,
    Heading2,
    Heading3,
    List,
    ListOrdered,
    Quote,
    Image as ImageIcon,
    Link as LinkIcon
} from "lucide-react"

export default function TiptapEditor({ value, onChange }) {
    const t = useT("shell")

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                bulletList: {},
                orderedList: {},
            }),
            Underline,
            Image,
            Link.configure({
                openOnClick: true,
            }),
            Placeholder.configure({
                placeholder: t("editor.placeholder"),
            }),
        ],

        content: value || "<p></p>",

        immediatelyRender: false,

        editorProps: {
            attributes: {
                class:
                    "min-h-[300px] p-4 focus:outline-none max-w-none [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:mt-4 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:mt-3 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:mt-2 [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:ml-6 [&_ol]:ml-6",
            },
        },

        onUpdate({ editor }) {
            const bodyHtml = editor.getHTML()
            const bodyText = editor.getText({ blockSeparator: "\n\n" })

            onChange &&
                onChange({
                    bodyHtml,
                    bodyText,
                })
        }
    })

    useEffect(() => {
        if (editor && value !== editor.getHTML()) {
            editor.commands.setContent(value || "<p></p>")
        }
    }, [value, editor])

    if (!editor) return null

    const buttonStyle = "p-2 rounded hover:bg-gray-200 transition"
    const active = "bg-gray-300"

    const addImage = () => {
        const url = prompt("Enter Image URL")
        if (url) {
            editor.chain().focus().setImage({ src: url }).run()
        }
    }

    const addLink = () => {
        const url = prompt("Enter URL")
        if (url) {
            editor.chain().focus().setLink({ href: url }).run()
        }
    }

    return (
        <div className="border rounded-lg overflow-hidden">

            {/* Toolbar */}
            <div className="flex flex-wrap gap-1 border-b p-2 bg-gray-50">

                <button type="button"
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    className={`${buttonStyle} ${editor.isActive("bold") ? active : ""}`}
                >
                    <Bold size={18} />
                </button>

                <button type="button"
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    className={`${buttonStyle} ${editor.isActive("italic") ? active : ""}`}
                >
                    <Italic size={18} />
                </button>

                <button type="button"
                    onClick={() => editor.chain().focus().toggleUnderline().run()}
                    className={`${buttonStyle} ${editor.isActive("underline") ? active : ""}`}
                >
                    <UnderlineIcon size={18} />
                </button>

                <button type="button"
                    onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                    className={buttonStyle}
                >
                    <Heading1 size={18} />
                </button>

                <button type="button"
                    onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                    className={buttonStyle}
                >
                    <Heading2 size={18} />
                </button>

                <button type="button"
                    onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                    className={buttonStyle}
                >
                    <Heading3 size={18} />
                </button>

                <button type="button"
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                    className={buttonStyle}
                >
                    <List size={18} />
                </button>

                <button type="button"
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                    className={buttonStyle}
                >
                    <ListOrdered size={18} />
                </button>

                <button type="button"
                    onClick={() => editor.chain().focus().toggleBlockquote().run()}
                    className={buttonStyle}
                >
                    <Quote size={18} />
                </button>

                <button type="button" onClick={addLink} className={buttonStyle}>
                    <LinkIcon size={18} />
                </button>

                <button type="button" onClick={addImage} className={buttonStyle}>
                    <ImageIcon size={18} />
                </button>

            </div>

            {/* Editor */}
            <EditorContent editor={editor} />

        </div>
    )
}