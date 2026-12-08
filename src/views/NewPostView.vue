<template>
  <div class="flex flex-col gap-6">
    <h1 class="text-2xl font-semibold tracking-tight">New post</h1>

    <form novalidate class="flex flex-col gap-6" @submit.prevent="submit">
      <FieldGroup>
        <Field :data-invalid="errors.title ? true : undefined">
          <FieldLabel for="post-title">Title</FieldLabel>
          <Input
            id="post-title"
            v-model="title"
            name="title"
            maxlength="200"
            autocomplete="off"
            placeholder="What do you want to talk about?"
            :aria-invalid="errors.title ? true : undefined"
            :aria-describedby="errors.title ? 'post-title-error' : undefined"
          />
          <FieldError id="post-title-error" :errors="[errors.title]" />
        </Field>

        <Field :data-invalid="errors.body ? true : undefined">
          <FieldLabel id="post-body-label" @click="bodyEditor?.focus()">Body</FieldLabel>
          <RichTextEditor
            id="post-body"
            ref="bodyEditor"
            v-model="body"
            labelledby="post-body-label"
            placeholder="Write your post…"
            :invalid="!!errors.body"
            :describedby="errors.body ? 'post-body-error' : undefined"
          />
          <FieldError id="post-body-error" :errors="[errors.body]" />
        </Field>
      </FieldGroup>

      <p v-if="submitError" role="alert" class="text-destructive text-sm">{{ submitError }}</p>

      <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <AlertDialog>
          <AlertDialogTrigger as-child>
            <Button type="button" variant="outline">Cancel</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Discard this post?</AlertDialogTitle>
              <AlertDialogDescription>
                The title and body you've written will be deleted. This can't be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep editing</AlertDialogCancel>
              <AlertDialogAction
                :class="buttonVariants({ variant: 'destructive' })"
                @click="router.push('/')"
              >
                Discard post
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Button type="submit" :disabled="submitting">
          <Loader2 v-if="submitting" class="animate-spin" />
          <Send v-else />
          {{ submitting ? 'Publishing…' : 'Publish' }}
        </Button>
      </div>
    </form>
  </div>
</template>

<script lang="ts" setup>
import { reactive, ref, useTemplateRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Loader2, Send } from '@lucide/vue'
import { api } from '@/api'
import RichTextEditor from '@/components/RichTextEditor.vue'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button, buttonVariants } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

const router = useRouter()
const bodyEditor = useTemplateRef('bodyEditor')

const title = ref('')
const body = ref('')
const errors = reactive<{ title?: string; body?: string }>({})
const submitting = ref(false)
const submitError = ref<string>()
const attempted = ref(false)

// After the first submit attempt, re-validate as the user fixes the fields.
watch([title, body], () => attempted.value && validate())

function validate(): boolean {
  errors.title = title.value.trim() ? undefined : 'Give your post a title.'
  const bodyText = new DOMParser().parseFromString(body.value, 'text/html').body.textContent ?? ''
  errors.body = bodyText.trim() ? undefined : 'Write something in the body.'
  return !errors.title && !errors.body
}

async function submit() {
  submitError.value = undefined
  attempted.value = true
  if (!validate()) return

  submitting.value = true
  try {
    const post = await api.posts.create({ title: title.value.trim(), body: body.value })
    await router.push({ name: 'post', params: { id: post.id } })
  } catch (error) {
    console.error(error)
    submitError.value = "Your post couldn't be published. Please try again."
  } finally {
    submitting.value = false
  }
}
</script>
