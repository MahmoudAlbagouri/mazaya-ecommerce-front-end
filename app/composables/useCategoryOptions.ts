import type { AdminCategory } from '~/types/models';

/** Categories for pickers: each main category followed by its sub-categories. */
export function useCategoryOptions() {
  const admin = useAdminService();
  const { data } = useAsyncData('admin-category-options', () => admin.categories.list(), {
    server: false,
    lazy: true,
    default: () => [] as AdminCategory[],
  });
  return computed(() =>
    data.value
      .filter((c) => !c.parentId)
      .flatMap((parent) => [
        { value: parent.id, label: arabicName(parent) },
        ...data.value.filter((c) => c.parentId === parent.id).map((c) => ({ value: c.id, label: `— ${arabicName(c)}` })),
      ]),
  );
}
