<script setup lang="ts">
import { ApiError } from "~/composables/useApi";

useHead({ title: "Staff · Affordable Brands Admin" });
const { api } = useApi();
const toast = useToast();
const { user } = useAuth();
const { data, pending, refresh } = useAsyncData("staff", () => api<any[]>("/admin/admins"));

const open = ref(false);
const editing = ref<any>(null);
const errors = ref<Record<string, string[]>>({});
const saving = ref(false);
const form = reactive({ username: "", name: "", password: "", is_super: false, is_active: true });

function openForm(a?: any) {
  editing.value = a || null;
  errors.value = {};
  form.username = a?.username || "";
  form.name = a?.name || "";
  form.password = "";
  form.is_super = a?.is_super ?? false;
  form.is_active = a?.is_active ?? true;
  open.value = true;
}

async function save() {
  const e: Record<string, string[]> = {};
  if (!editing.value && !/^[a-z0-9_.]{3,50}$/.test(form.username.trim().toLowerCase())) e.username = ["3–50 lowercase letters, numbers, . or _"];
  if (!editing.value && form.password.length < 6) e.password = ["At least 6 characters"];
  if (editing.value && form.password && form.password.length < 6) e.password = ["At least 6 characters"];
  errors.value = e;
  if (Object.keys(e).length) return;

  saving.value = true;
  try {
    if (editing.value) {
      await api(`/admin/admins/${editing.value.id}`, {
        method: "PATCH",
        body: { name: form.name.trim(), is_super: form.is_super, is_active: form.is_active, ...(form.password ? { password: form.password } : {}) },
      });
    } else {
      await api("/admin/admins", {
        method: "POST",
        body: { username: form.username.trim().toLowerCase(), name: form.name.trim() || undefined, password: form.password, is_super: form.is_super },
      });
    }
    toast.success(editing.value ? "Staff member saved" : "Staff member added");
    open.value = false;
    refresh();
  } catch (err) {
    if (err instanceof ApiError) errors.value = err.fields;
  } finally {
    saving.value = false;
  }
}

const toDelete = ref<any>(null);
const deleting = ref(false);
async function remove() {
  deleting.value = true;
  try {
    await api(`/admin/admins/${toDelete.value.id}`, { method: "DELETE" });
    toast.success("Removed");
    toDelete.value = null;
    refresh();
  } finally {
    deleting.value = false;
  }
}
const isSelf = (a: any) => a.id === user.value?.id;
</script>

<template>
  <div>
    <PageHeader title="Staff" subtitle="People who can sign in to this admin.">
      <button class="btn btn-primary" @click="openForm()"><Icon name="lucide:user-plus" class="size-4" /> Add staff</button>
    </PageHeader>

    <div class="card overflow-hidden">
      <SkeletonRows v-if="pending && !data" :rows="3" />
      <ul v-else class="divide-y divide-line">
        <li v-for="a in data" :key="a.id" class="flex items-center gap-3 px-4 py-3.5 sm:px-5">
          <span class="grid size-10 shrink-0 place-items-center rounded-full text-[13px] font-bold" :class="a.is_super ? 'bg-ink text-white' : 'bg-sand'">
            {{ (a.name || a.username).slice(0, 1).toUpperCase() }}
          </span>
          <div class="min-w-0 flex-1">
            <p class="flex flex-wrap items-center gap-2 font-semibold">
              {{ a.name || a.username }}
              <span v-if="isSelf(a)" class="rounded-md bg-paper px-1.5 py-0.5 text-[11px] font-semibold text-muted">You</span>
              <StatusBadge v-if="!a.is_active" status="inactive" />
            </p>
            <p class="truncate text-[12.5px] text-muted">@{{ a.username }} · {{ a.is_super ? "Owner (full access)" : "Staff" }} · Last sign-in {{ a.last_login_at ? formatDateTime(a.last_login_at) : "never" }}</p>
          </div>
          <button class="btn-icon" :aria-label="`Edit ${a.username}`" @click="openForm(a)"><Icon name="lucide:pencil" class="size-4" /></button>
          <button v-if="!isSelf(a)" class="btn-icon text-danger hover:bg-red-50" :aria-label="`Remove ${a.username}`" @click="toDelete = a"><Icon name="lucide:trash-2" class="size-4" /></button>
        </li>
      </ul>
    </div>

    <AppModal :open="open" :title="editing ? `Edit @${editing.username}` : 'Add staff member'" size="sm" @close="open = false">
      <form id="staff-form" novalidate class="space-y-4 pb-2" @submit.prevent="save">
        <div v-if="!editing">
          <label class="label" for="s-user">Username</label>
          <input id="s-user" v-model="form.username" class="input" :class="{ 'input-error': errors.username }" autocapitalize="none" autocomplete="off" />
          <FieldError :errors="errors" name="username" />
        </div>
        <div>
          <label class="label" for="s-name">Display name</label>
          <input id="s-name" v-model="form.name" class="input" maxlength="255" />
        </div>
        <div>
          <label class="label" for="s-pass">{{ editing ? "New password" : "Password" }}</label>
          <input id="s-pass" v-model="form.password" type="password" class="input" :class="{ 'input-error': errors.password }" autocomplete="new-password" :placeholder="editing ? 'Leave blank to keep current' : ''" />
          <FieldError :errors="errors" name="password" />
        </div>
        <AppToggle v-model="form.is_super" label="Owner access" description="Can manage staff accounts." :disabled="editing && isSelf(editing)" />
        <AppToggle v-if="editing" v-model="form.is_active" label="Can sign in" :disabled="isSelf(editing)" />
      </form>
      <template #footer>
        <button class="btn btn-secondary flex-1 sm:flex-none" @click="open = false">Cancel</button>
        <button type="submit" form="staff-form" class="btn btn-primary flex-1 sm:flex-none" :disabled="saving">
          <Icon v-if="saving" name="lucide:loader-circle" class="size-4 animate-spin" /> Save
        </button>
      </template>
    </AppModal>

    <ConfirmDialog :open="!!toDelete" :title="`Remove @${toDelete?.username}?`" message="They will lose access to the admin immediately." confirm-text="Remove" danger :loading="deleting" @close="toDelete = null" @confirm="remove" />
  </div>
</template>
