<script setup lang="ts">
import { ApiError } from "~/composables/useApi";

const props = defineProps<{ kind: "categories" | "brands" }>();
const { api } = useApi();
const toast = useToast();
const img = useImg();

const meta = computed(() =>
  props.kind === "categories"
    ? { title: "Categories", singular: "category", imageKey: "image_url", imageLabel: "Cover image", icon: "lucide:layout-grid", filter: "category_id" }
    : { title: "Brands", singular: "brand", imageKey: "logo_url", imageLabel: "Logo", icon: "lucide:badge-check", filter: "brand_id" },
);

const q = ref("");
const { data, pending, refresh } = useAsyncData(props.kind, () => api<any[]>(`/admin/${props.kind}`));
const list = computed(() =>
  (data.value || []).filter((x) => !q.value || x.name.toLowerCase().includes(q.value.toLowerCase())),
);

const open = ref(false);
const editing = ref<any>(null);
const form = reactive({ name: "", slug: "", description: "", image: null as string | null, sort_order: 0, is_active: true });
const errors = ref<Record<string, string[]>>({});
const saving = ref(false);

function openForm(item?: any) {
  editing.value = item || null;
  errors.value = {};
  form.name = item?.name || "";
  form.slug = item?.slug || "";
  form.description = item?.description || "";
  form.image = item?.[meta.value.imageKey] || null;
  form.sort_order = item?.sort_order ?? (data.value?.length || 0);
  form.is_active = item?.is_active ?? true;
  open.value = true;
}

async function save() {
  if (!form.name.trim()) {
    errors.value = { name: ["Name is required"] };
    return;
  }
  saving.value = true;
  const body: any = {
    name: form.name.trim(),
    description: form.description.trim() || null,
    [meta.value.imageKey]: form.image || null,
    sort_order: +form.sort_order || 0,
    is_active: form.is_active,
  };
  if (form.slug.trim()) body.slug = form.slug.trim();
  try {
    await api(editing.value ? `/admin/${props.kind}/${editing.value.id}` : `/admin/${props.kind}`, {
      method: editing.value ? "PATCH" : "POST",
      body,
    });
    toast.success(editing.value ? "Saved" : `${capitalize(meta.value.singular)} created`);
    open.value = false;
    useCatalogOptions().load(true);
    refresh();
  } catch (e) {
    if (e instanceof ApiError) errors.value = e.fields;
  } finally {
    saving.value = false;
  }
}

const toDelete = ref<any>(null);
const deleting = ref(false);
async function remove() {
  deleting.value = true;
  try {
    await api(`/admin/${props.kind}/${toDelete.value.id}`, { method: "DELETE" });
    toast.success("Deleted");
    toDelete.value = null;
    refresh();
  } finally {
    deleting.value = false;
  }
}
</script>

<template>
  <div>
    <PageHeader :title="meta.title" :subtitle="data ? `${data.length} ${meta.title.toLowerCase()}` : ' '">
      <button class="btn btn-primary" @click="openForm()"><Icon name="lucide:plus" class="size-4" /> New {{ meta.singular }}</button>
    </PageHeader>

    <div class="card overflow-hidden">
      <div class="border-b border-line p-3 sm:p-4">
        <SearchInput v-model="q" :placeholder="`Search ${meta.title.toLowerCase()}`" class="sm:max-w-sm" />
      </div>
      <SkeletonRows v-if="pending && !data" :rows="5" />
      <ul v-else-if="list.length" class="divide-y divide-line">
        <li v-for="x in list" :key="x.id" class="flex items-center gap-3 px-4 py-3 sm:px-5">
          <button class="flex min-w-0 flex-1 items-center gap-3 text-left" @click="openForm(x)">
            <img v-if="x[meta.imageKey]" :src="img(x[meta.imageKey])" alt="" class="size-12 shrink-0 rounded-xl border border-line bg-sand object-cover" loading="lazy" />
            <div v-else class="grid size-12 shrink-0 place-items-center rounded-xl bg-ink font-display text-[17px] font-extrabold text-white">
              {{ x.name.slice(0, 1) }}
            </div>
            <div class="min-w-0">
              <p class="flex items-center gap-2 font-semibold">
                <span class="truncate">{{ x.name }}</span>
                <StatusBadge v-if="!x.is_active" status="inactive" />
              </p>
              <p class="truncate text-[12.5px] text-muted">/{{ x.slug }}<span v-if="x.description"> · {{ x.description }}</span></p>
            </div>
          </button>
          <NuxtLink :to="`/products?${meta.filter}=${x.id}`" class="num hidden h-9 items-center rounded-full bg-paper px-3 text-[12.5px] font-semibold whitespace-nowrap hover:bg-sand sm:inline-flex">
            {{ x.product_count }} products
          </NuxtLink>
          <span class="num text-[12.5px] text-muted sm:hidden">{{ x.product_count }}</span>
          <button class="btn-icon" :aria-label="`Edit ${x.name}`" @click="openForm(x)"><Icon name="lucide:pencil" class="size-4" /></button>
          <button class="btn-icon text-danger hover:bg-red-50" :aria-label="`Delete ${x.name}`" @click="toDelete = x"><Icon name="lucide:trash-2" class="size-4" /></button>
        </li>
      </ul>
      <EmptyState v-else :title="`No ${meta.title.toLowerCase()} yet`" :icon="meta.icon">
        <button class="btn btn-primary" @click="openForm()"><Icon name="lucide:plus" class="size-4" /> New {{ meta.singular }}</button>
      </EmptyState>
    </div>

    <AppModal :open="open" :title="editing ? `Edit ${meta.singular}` : `New ${meta.singular}`" @close="open = false">
      <form id="catalog-form" novalidate class="space-y-4 pb-2" @submit.prevent="save">
        <div>
          <label class="label" for="c-name">Name</label>
          <input id="c-name" v-model="form.name" class="input" :class="{ 'input-error': errors.name }" maxlength="100" />
          <FieldError :errors="errors" name="name" />
        </div>
        <div>
          <label class="label" for="c-slug">Slug <span class="font-normal text-muted">(optional)</span></label>
          <input id="c-slug" v-model="form.slug" class="input" :class="{ 'input-error': errors.slug }" placeholder="auto-generated from name" />
          <FieldError :errors="errors" name="slug" />
        </div>
        <div>
          <label class="label" for="c-desc">Description</label>
          <textarea id="c-desc" v-model="form.description" rows="2" class="input" />
        </div>
        <div>
          <span class="label">{{ meta.imageLabel }}</span>
          <ImageUploader v-model="form.image" :aspect="kind === 'categories' ? 'portrait' : 'square'" />
        </div>
        <div class="grid grid-cols-[110px_1fr] items-end gap-4">
          <div>
            <label class="label" for="c-sort">Sort order</label>
            <input id="c-sort" v-model.number="form.sort_order" type="number" class="input num" />
          </div>
          <div class="pb-2"><AppToggle v-model="form.is_active" label="Visible in store" /></div>
        </div>
      </form>
      <template #footer>
        <button class="btn btn-secondary flex-1 sm:flex-none" @click="open = false">Cancel</button>
        <button type="submit" form="catalog-form" class="btn btn-primary flex-1 sm:flex-none" :disabled="saving">
          <Icon v-if="saving" name="lucide:loader-circle" class="size-4 animate-spin" /> Save
        </button>
      </template>
    </AppModal>

    <ConfirmDialog
      :open="!!toDelete"
      :title="`Delete ${toDelete?.name}?`"
      :message="toDelete?.product_count ? `${toDelete.product_count} products will be left without a ${meta.singular}. They stay in the store.` : 'This cannot be undone.'"
      confirm-text="Delete"
      danger
      :loading="deleting"
      @close="toDelete = null"
      @confirm="remove"
    />
  </div>
</template>
