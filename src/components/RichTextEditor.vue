<template>
  <div
    data-slot="rich-text-editor"
    :data-invalid="invalid || undefined"
    :class="
      cn(
        'dark:bg-input/30 border-input w-full min-w-0 overflow-hidden rounded-md border bg-transparent shadow-xs transition-[color,box-shadow]',
        'focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-3',
        'data-invalid:ring-destructive/20 dark:data-invalid:ring-destructive/40 data-invalid:border-destructive',
        props.class,
      )
    "
  >
    <div
      role="toolbar"
      aria-label="Formatting"
      :aria-controls="id"
      class="bg-muted/40 text-foreground flex flex-wrap items-center gap-0.5 border-b p-1"
      @mousedown.prevent
    >
      <template v-for="(group, index) in toolbar" :key="index">
        <Separator v-if="index > 0" orientation="vertical" class="mx-1 h-5!" />
        <Toggle
          v-for="item in group"
          :key="item.label"
          size="sm"
          :aria-label="item.label"
          :title="item.label"
          :model-value="editor?.isActive(item.name, item.attributes) ?? false"
          :disabled="!editor"
          @update:model-value="item.run()"
        >
          <component :is="item.icon" />
        </Toggle>
      </template>

      <Separator orientation="vertical" class="mx-1 h-5!" />
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Undo"
        title="Undo"
        :disabled="!editor?.can().undo()"
        @click="editor?.chain().focus().undo().run()"
      >
        <Undo2 />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Redo"
        title="Redo"
        :disabled="!editor?.can().redo()"
        @click="editor?.chain().focus().redo().run()"
      >
        <Redo2 />
      </Button>
    </div>

    <EditorContent :editor="editor" />
  </div>
</template>

<script setup lang="ts">
import type { Component, HTMLAttributes } from 'vue'
import { onBeforeUnmount, watch } from 'vue'
import { EditorContent, useEditor } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import { Placeholder } from '@tiptap/extensions'
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  Italic,
  List,
  ListOrdered,
  Redo2,
  Strikethrough,
  TextQuote,
  Undo2,
} from '@lucide/vue'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Toggle } from '@/components/ui/toggle'

const props = defineProps<{
  /** Id of the editable element, so labels and error messages can reference it. */
  id: string
  /** Id of the element labelling the editor. */
  labelledby?: string
  /** Id of the element describing the editor, such as an error message. */
  describedby?: string
  placeholder?: string
  invalid?: boolean
  class?: HTMLAttributes['class']
}>()

/** The editor content as HTML. An empty editor is `''`. */
const model = defineModel<string>({ default: '' })

function attributes(): Record<string, string> {
  const attrs: Record<string, string> = {
    id: props.id,
    role: 'textbox',
    'aria-multiline': 'true',
    class:
      'prose prose-sm dark:prose-invert max-w-none min-h-48 px-3 py-2 outline-none md:prose-base md:text-sm',
  }
  if (props.labelledby) attrs['aria-labelledby'] = props.labelledby
  if (props.describedby) attrs['aria-describedby'] = props.describedby
  if (props.invalid) attrs['aria-invalid'] = 'true'
  return attrs
}

const editor = useEditor({
  content: model.value,
  extensions: [
    StarterKit.configure({ heading: { levels: [2, 3] }, link: false }),
    Placeholder.configure({ placeholder: () => props.placeholder ?? '' }),
  ],
  editorProps: { attributes: attributes() },
  onUpdate: ({ editor }) => {
    model.value = editor.isEmpty ? '' : editor.getHTML()
  },
})

watch(
  () => [props.id, props.labelledby, props.describedby, props.invalid],
  () => editor.value?.setOptions({ editorProps: { attributes: attributes() } }),
)

watch(model, (value) => {
  const current = editor.value
  if (!current) return
  const html = current.isEmpty ? '' : current.getHTML()
  if (value !== html) current.commands.setContent(value, { emitUpdate: false })
})

interface ToolbarItem {
  label: string
  icon: Component
  name: string
  attributes?: Record<string, unknown>
  run: () => void
}

const chain = () => editor.value!.chain().focus()

const toolbar: ToolbarItem[][] = [
  [
    { label: 'Bold', icon: Bold, name: 'bold', run: () => chain().toggleBold().run() },
    { label: 'Italic', icon: Italic, name: 'italic', run: () => chain().toggleItalic().run() },
    {
      label: 'Strikethrough',
      icon: Strikethrough,
      name: 'strike',
      run: () => chain().toggleStrike().run(),
    },
    { label: 'Inline code', icon: Code, name: 'code', run: () => chain().toggleCode().run() },
  ],
  [
    {
      label: 'Heading 2',
      icon: Heading2,
      name: 'heading',
      attributes: { level: 2 },
      run: () => chain().toggleHeading({ level: 2 }).run(),
    },
    {
      label: 'Heading 3',
      icon: Heading3,
      name: 'heading',
      attributes: { level: 3 },
      run: () => chain().toggleHeading({ level: 3 }).run(),
    },
  ],
  [
    {
      label: 'Bulleted list',
      icon: List,
      name: 'bulletList',
      run: () => chain().toggleBulletList().run(),
    },
    {
      label: 'Numbered list',
      icon: ListOrdered,
      name: 'orderedList',
      run: () => chain().toggleOrderedList().run(),
    },
    {
      label: 'Quote',
      icon: TextQuote,
      name: 'blockquote',
      run: () => chain().toggleBlockquote().run(),
    },
  ],
]

function focus() {
  editor.value?.commands.focus()
}

defineExpose({ focus })

onBeforeUnmount(() => editor.value?.destroy())
</script>

<style>
@reference '../style.css';

[data-slot='rich-text-editor'] .tiptap p.is-editor-empty:first-child::before {
  @apply text-muted-foreground pointer-events-none float-left h-0;
  content: attr(data-placeholder);
}
</style>
