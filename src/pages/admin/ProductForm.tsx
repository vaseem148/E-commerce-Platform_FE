import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion, type MotionProps } from 'framer-motion';
import toast from 'react-hot-toast';
import { ArrowLeft, Eye, Save, Sparkles, Tags, Wallet } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  Select,
  Skeleton,
  Switch,
  Textarea,
} from '@/components/ui';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/common/ErrorState';
import { ImageUrlEditor } from '@/components/admin/manage/ImageUrlEditor';
import { ProductPreviewCard } from '@/components/admin/manage/ProductPreviewCard';
import { StickyFormBar } from '@/components/admin/manage/StickyFormBar';
import { TagInput } from '@/components/admin/manage/TagInput';
import { api, getErrorMessage } from '@/lib/api';
import { formatPrice } from '@/lib/format';
import { buildQuery, seedImage, slugify } from '@/lib/utils';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { useCategories } from '@/hooks/useProducts';
import type { AdminProductPayload, Paginated, Product } from '@/types';

/* ------------------------------------------------------------------ */
/* Form model                                                          */
/* ------------------------------------------------------------------ */

interface FormState {
  name: string;
  brand: string;
  categoryId: string;
  description: string;
  price: string;
  compareAt: string;
  stock: string;
  images: string[];
  tags: string[];
  isFeatured: boolean;
  isActive: boolean;
}

type FieldKey = 'name' | 'brand' | 'categoryId' | 'price' | 'compareAt' | 'stock' | 'images';
type FieldErrors = Partial<Record<FieldKey, string>>;

const EMPTY: FormState = {
  name: '',
  brand: '',
  categoryId: '',
  description: '',
  price: '',
  compareAt: '',
  stock: '0',
  images: [''],
  tags: [],
  isFeatured: false,
  isActive: true,
};

function fromProduct(product: Product): FormState {
  return {
    name: product.name,
    brand: product.brand,
    categoryId: String(product.category.id),
    description: product.description,
    price: String(product.price),
    compareAt: product.compare_at_price === null ? '' : String(product.compare_at_price),
    stock: String(product.stock),
    images: product.images.length > 0 ? [...product.images] : [''],
    tags: [...product.tags],
    isFeatured: product.is_featured,
    isActive: product.is_active,
  };
}

function toPayload(form: FormState): AdminProductPayload {
  return {
    name: form.name.trim(),
    description: form.description.trim(),
    price: Number(form.price),
    compare_at_price: form.compareAt.trim() ? Number(form.compareAt) : null,
    stock: Math.trunc(Number(form.stock || '0')),
    brand: form.brand.trim(),
    category_id: Number(form.categoryId),
    images: form.images.map((url) => url.trim()).filter(Boolean),
    tags: form.tags.map((tag) => tag.trim()).filter(Boolean),
    is_featured: form.isFeatured,
    is_active: form.isActive,
  };
}

function isImageUrl(value: string): boolean {
  return /^(https?:\/\/|data:image\/|\/)/i.test(value.trim());
}

function validate(form: FormState): FieldErrors {
  const errors: FieldErrors = {};

  const name = form.name.trim();
  if (!name) errors.name = 'A product name is required.';
  else if (name.length > 200) errors.name = 'Keep the name under 200 characters.';

  if (form.brand.trim().length > 120) errors.brand = 'Keep the brand under 120 characters.';

  if (!form.categoryId) errors.categoryId = 'Choose a category.';

  const price = Number(form.price);
  if (!form.price.trim() || Number.isNaN(price)) errors.price = 'Enter a price.';
  else if (price < 0) errors.price = 'The price cannot be negative.';

  if (form.compareAt.trim()) {
    const compareAt = Number(form.compareAt);
    if (Number.isNaN(compareAt)) errors.compareAt = 'Enter a valid amount.';
    else if (compareAt < 0) errors.compareAt = 'The compare-at price cannot be negative.';
    else if (!Number.isNaN(price) && compareAt <= price) {
      errors.compareAt = 'The compare-at price must be higher than the price.';
    }
  }

  const stock = Number(form.stock);
  if (!form.stock.trim() || Number.isNaN(stock)) errors.stock = 'Enter a stock count.';
  else if (stock < 0) errors.stock = 'Stock cannot be negative.';
  else if (!Number.isInteger(stock)) errors.stock = 'Stock must be a whole number.';

  const images = form.images.map((url) => url.trim()).filter(Boolean);
  if (images.length === 0) errors.images = 'Add at least one image URL.';
  else if (!images.every(isImageUrl)) {
    errors.images = 'Image URLs must start with http://, https:// or /.';
  }

  return errors;
}

/* ------------------------------------------------------------------ */
/* Data loading                                                        */
/* ------------------------------------------------------------------ */

const NOT_FOUND_MESSAGE = 'That product no longer exists in the catalog.';

/**
 * There is no admin get-by-id endpoint, so the product is located by walking
 * the admin listing a page at a time until the id turns up.
 */
async function fetchAdminProductById(productId: number): Promise<Product> {
  let page = 1;
  let pages = 1;

  while (page <= pages && page <= 40) {
    const query = buildQuery({ page, page_size: 100 });
    const { data } = await api.get<Paginated<Product>>(`/admin/products?${query}`);

    const found = data.items.find((item) => item.id === productId);
    if (found) return found;

    pages = Math.max(1, data.pages);
    page += 1;
  }

  throw new Error(NOT_FOUND_MESSAGE);
}

function FormSkeleton() {
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]" aria-busy="true">
      <span className="sr-only">Loading product</span>
      <div className="space-y-6">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="rounded-2xl border border-border bg-surface p-6 shadow-soft">
            <Skeleton className="h-4 w-40" />
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-11 w-full sm:col-span-2" />
            </div>
          </div>
        ))}
      </div>
      <div className="hidden xl:block">
        <Skeleton className="h-[26rem] w-full rounded-2xl" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

/** Create and edit screen for a catalog product, with a live storefront preview. */
export default function ProductForm() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const reduce = useReducedMotion();

  const productId = id ? Number(id) : null;
  const isEdit = productId !== null && Number.isFinite(productId);
  useDocumentTitle(isEdit ? 'Edit product' : 'New product');

  const [form, setForm] = useState<FormState>(() =>
    isEdit
      ? EMPTY
      : { ...EMPTY, images: [seedImage(`nexa-${Math.random().toString(36).slice(2, 8)}`)] },
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [baseline, setBaseline] = useState<string>('');

  const productQuery = useQuery({
    queryKey: ['admin', 'products', 'detail', productId],
    queryFn: () => fetchAdminProductById(Number(id)),
    enabled: isEdit,
    retry: false,
  });

  const categoriesQuery = useCategories();
  const categories = useMemo(() => categoriesQuery.data ?? [], [categoriesQuery.data]);

  const loaded = productQuery.data;

  useEffect(() => {
    if (!loaded) return;
    const next = fromProduct(loaded);
    setForm(next);
    setBaseline(JSON.stringify(next));
  }, [loaded]);

  // A brand new product defaults to the first category once they arrive.
  useEffect(() => {
    if (isEdit || categories.length === 0) return;
    setForm((prev) => (prev.categoryId ? prev : { ...prev, categoryId: String(categories[0]!.id) }));
  }, [isEdit, categories]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key as FieldKey];
      return next;
    });
  };

  const saveMutation = useMutation({
    mutationFn: async (payload: AdminProductPayload) => {
      if (isEdit) {
        const { data } = await api.patch<Product>(`/admin/products/${productId}`, payload);
        return data;
      }
      const { data } = await api.post<Product>('/admin/products', payload);
      return data;
    },
    onSuccess: (product) => {
      toast.success(isEdit ? `"${product.name}" was updated.` : `"${product.name}" was created.`);
      void queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      void queryClient.invalidateQueries({ queryKey: ['products'] });
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
      navigate('/admin/products');
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Could not save that product.'));
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate(form);
    setErrors(found);

    if (Object.keys(found).length > 0) {
      toast.error('Please fix the highlighted fields.');
      return;
    }

    saveMutation.mutate(toPayload(form));
  };

  /* --- derived values ------------------------------------------------ */

  const price = Number(form.price);
  const compareAt = Number(form.compareAt);
  const safePrice = Number.isFinite(price) && price > 0 ? price : 0;
  const safeCompareAt =
    form.compareAt.trim() && Number.isFinite(compareAt) && compareAt > safePrice ? compareAt : null;
  const discountPercent =
    safeCompareAt !== null ? Math.round(((safeCompareAt - safePrice) / safeCompareAt) * 100) : 0;
  const savings = safeCompareAt !== null ? safeCompareAt - safePrice : 0;

  const stockValue = Number(form.stock);
  const safeStock = Number.isFinite(stockValue) && stockValue > 0 ? Math.trunc(stockValue) : 0;

  const categoryOptions = categories.map((entry) => ({
    value: String(entry.id),
    label: entry.name,
  }));

  const categoryName =
    categories.find((entry) => String(entry.id) === form.categoryId)?.name ?? '';

  const errorCount = Object.keys(errors).length;
  const dirty = isEdit ? baseline !== '' && JSON.stringify(form) !== baseline : true;

  const previewImage = form.images.map((url) => url.trim()).find(Boolean);

  const containerMotion: MotionProps = reduce
    ? {}
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.4, ease: 'easeOut' },
      };

  /* --- render -------------------------------------------------------- */

  const header = (
    <PageHeader
      title={isEdit ? 'Edit product' : 'New product'}
      description={
        isEdit
          ? 'Update the catalog entry. Changes go live on the storefront as soon as you save.'
          : 'Add a product to the Nexa catalog. The preview shows exactly how it will look.'
      }
      breadcrumbs={[
        { label: 'Admin', to: '/admin' },
        { label: 'Products', to: '/admin/products' },
        { label: isEdit ? 'Edit' : 'New' },
      ]}
      actions={
        <Button
          variant="outline"
          onClick={() => navigate('/admin/products')}
          leftIcon={<ArrowLeft className="h-4 w-4" />}
        >
          Back to products
        </Button>
      }
    />
  );

  if (isEdit && productQuery.isPending) {
    return (
      <div className="mx-auto w-full max-w-7xl">
        {header}
        <FormSkeleton />
      </div>
    );
  }

  if (isEdit && productQuery.isError) {
    const notFound =
      productQuery.error instanceof Error && productQuery.error.message === NOT_FOUND_MESSAGE;
    return (
      <div className="mx-auto w-full max-w-7xl">
        {header}
        {notFound ? (
          <EmptyState
            title="Product not found"
            description="This product may have been deleted. Head back to the catalog to pick another one."
            action={
              <Button onClick={() => navigate('/admin/products')}>Back to products</Button>
            }
          />
        ) : (
          <ErrorState
            title="Could not load that product"
            error={productQuery.error}
            onRetry={() => void productQuery.refetch()}
          />
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl">
      {header}

      <form noValidate onSubmit={handleSubmit}>
        <motion.div {...containerMotion} className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
          <div className="min-w-0 space-y-6">
            {/* Basics ------------------------------------------------- */}
            <Card>
              <CardHeader>
                <CardTitle>Basics</CardTitle>
                <p className="text-sm text-muted">
                  How the product is named and grouped across the store.
                </p>
              </CardHeader>
              <CardBody className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Product name"
                    required
                    value={form.name}
                    onChange={(event) => set('name', event.target.value)}
                    placeholder="Aurora Wireless Headphones"
                    error={errors.name}
                    hint={
                      errors.name || !form.name.trim()
                        ? undefined
                        : `Slug preview: /product/${slugify(form.name)}`
                    }
                  />
                  <Input
                    label="Brand"
                    value={form.brand}
                    onChange={(event) => set('brand', event.target.value)}
                    placeholder="Nexa Audio"
                    error={errors.brand}
                  />
                </div>

                <Select
                  label="Category"
                  required
                  options={categoryOptions}
                  placeholder={categoriesQuery.isPending ? 'Loading categories...' : 'Select a category'}
                  value={form.categoryId}
                  disabled={categoriesQuery.isPending || categoryOptions.length === 0}
                  onChange={(event) => set('categoryId', event.target.value)}
                  error={
                    errors.categoryId ??
                    (categoriesQuery.isError ? 'Categories could not be loaded.' : undefined)
                  }
                />

                <Textarea
                  label="Description"
                  rows={6}
                  value={form.description}
                  onChange={(event) => set('description', event.target.value)}
                  placeholder="What makes this product worth buying? Materials, dimensions, what is in the box."
                />
              </CardBody>
            </Card>

            {/* Pricing ------------------------------------------------ */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet aria-hidden="true" className="h-4 w-4 text-brand" />
                  Pricing and stock
                </CardTitle>
                <p className="text-sm text-muted">
                  All amounts are in INR and are shown to customers exactly as entered.
                </p>
              </CardHeader>
              <CardBody className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  <Input
                    label="Price"
                    required
                    type="number"
                    min={0}
                    step={1}
                    inputMode="decimal"
                    value={form.price}
                    onChange={(event) => set('price', event.target.value)}
                    placeholder="2499"
                    error={errors.price}
                  />
                  <Input
                    label="Compare-at price"
                    type="number"
                    min={0}
                    step={1}
                    inputMode="decimal"
                    value={form.compareAt}
                    onChange={(event) => set('compareAt', event.target.value)}
                    placeholder="Optional"
                    error={errors.compareAt}
                  />
                  <Input
                    label="Stock on hand"
                    required
                    type="number"
                    min={0}
                    step={1}
                    inputMode="numeric"
                    value={form.stock}
                    onChange={(event) => set('stock', event.target.value)}
                    placeholder="25"
                    error={errors.stock}
                  />
                </div>

                <div
                  aria-live="polite"
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-surface-2/50 px-4 py-3.5"
                >
                  {discountPercent > 0 ? (
                    <>
                      <Badge variant="success" size="md">
                        {discountPercent}% off
                      </Badge>
                      <p className="text-sm text-muted">
                        Customers save{' '}
                        <span className="font-semibold text-text">{formatPrice(savings)}</span> on
                        the list price of {formatPrice(safeCompareAt ?? 0)}.
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-muted">
                      Set a compare-at price above the selling price to show a discount badge on the
                      storefront.
                    </p>
                  )}
                </div>
              </CardBody>
            </Card>

            {/* Media -------------------------------------------------- */}
            <Card>
              <CardHeader>
                <CardTitle>Media</CardTitle>
                <p className="text-sm text-muted">
                  Up to five images. The first one is used on cards and in search results.
                </p>
              </CardHeader>
              <CardBody>
                <ImageUrlEditor
                  value={form.images}
                  onChange={(images) => set('images', images)}
                  productName={form.name}
                  error={errors.images}
                  onSuggest={() =>
                    seedImage(
                      `${slugify(form.name) || 'nexa-product'}-${form.images.length + 1}`,
                    )
                  }
                />
              </CardBody>
            </Card>

            {/* Organisation ------------------------------------------- */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tags aria-hidden="true" className="h-4 w-4 text-brand" />
                  Organisation
                </CardTitle>
                <p className="text-sm text-muted">
                  Tags, storefront visibility and homepage placement.
                </p>
              </CardHeader>
              <CardBody className="space-y-6">
                <TagInput value={form.tags} onChange={(tags) => set('tags', tags)} />

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-border bg-surface-2/50 px-4 py-3.5">
                    <Switch
                      checked={form.isFeatured}
                      onChange={(next) => set('isFeatured', next)}
                      label="Featured"
                      description="Show this product in the homepage highlights."
                    />
                  </div>
                  <div className="rounded-xl border border-border bg-surface-2/50 px-4 py-3.5">
                    <Switch
                      checked={form.isActive}
                      onChange={(next) => set('isActive', next)}
                      label="Active"
                      description="Inactive products are hidden from the storefront."
                    />
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>

          {/* Live preview ---------------------------------------------- */}
          <aside aria-label="Live product preview" className="min-w-0">
            <div className="xl:sticky xl:top-24">
              <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
                <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                Live preview
              </p>

              <ProductPreviewCard
                name={form.name}
                brand={form.brand}
                categoryName={categoryName}
                price={safePrice}
                compareAt={safeCompareAt}
                image={previewImage}
                tags={form.tags}
                isFeatured={form.isFeatured}
                isActive={form.isActive}
                stock={safeStock}
              />

              <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-muted">
                <Sparkles aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                This updates as you type. Ratings and review counts are generated from real customer
                activity once the product is live.
              </p>
            </div>
          </aside>
        </motion.div>

        <StickyFormBar
          status={
            errorCount > 0 ? (
              <span role="alert" className="font-medium text-danger">
                {errorCount} {errorCount === 1 ? 'field needs' : 'fields need'} attention
              </span>
            ) : isEdit && !dirty ? (
              'No changes to save yet.'
            ) : isEdit ? (
              'You have unsaved changes.'
            ) : (
              'This product will be created in the Nexa catalog.'
            )
          }
        >
          <Button
            variant="ghost"
            onClick={() => navigate('/admin/products')}
            disabled={saveMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            loading={saveMutation.isPending}
            disabled={isEdit && !dirty}
            leftIcon={<Save className="h-4 w-4" />}
          >
            {isEdit ? 'Save changes' : 'Create product'}
          </Button>
        </StickyFormBar>
      </form>
    </div>
  );
}
