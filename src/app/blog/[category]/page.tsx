import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { getBlogCatalog } from '../blog-data';
import { SITE_URL, slugify, buildBlogPath, trimText } from '@/app/metadata-utils';

export const revalidate = 900;
type Props = { params: { category: string }; searchParams?: { page?: string } };
async function categoryData({ params, searchParams = {} }: Props) {
  const slug = slugify(params.category);
  if (slug === 'motorcycle-launches') permanentRedirect('/blog/motorcycle-launch');
  const blogs = (await getBlogCatalog()).filter(blog => slugify(blog.blog_category?.name) === slug);
  if (!blogs.length) notFound();
  const value = searchParams.page || '1';
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value))) notFound();
  const page = Number(value), pages = Math.ceil(blogs.length / 24);
  if (page < 1 || page > pages) notFound();
  const path = `/blog/${slug}`;
  const url = path + (page > 1 ? `?page=${page}` : '');
  if (params.category !== slug || searchParams.page === '1' || String(page) !== value) permanentRedirect(url);
  return { blogs, page, pages, path, url, name: blogs[0].blog_category.name };
}
export async function generateMetadata(props: Props): Promise<Metadata> {
  const c = await categoryData(props);
  return { title: `${c.name}${c.page > 1 ? ` - Page ${c.page}` : ''} | ebike.pk`,
    description: `Read ${c.name.toLowerCase()} articles, motorcycle news and guides on ebike.pk.`,
    alternates: { canonical: SITE_URL + c.url },
  };
}
export default async function BlogCategory(props: Props) {
  const c = await categoryData(props);
  return <main style={{ maxWidth: 1100, margin: '32px auto', padding: '0 20px' }}>
    <nav aria-label="Breadcrumb"><Link href="/blog">Blog</Link> / {c.name}</nav>
    <h1>{c.name}{c.page > 1 ? ` - Page ${c.page}` : ''}</h1>
    <p>Browse {c.name.toLowerCase()} articles and updates from ebike.pk.</p>
    {c.blogs.slice((c.page - 1) * 24, c.page * 24).map(blog => <article key={blog.id}>
      <h2><Link href={buildBlogPath(blog)}>{blog.blogTitle}</Link></h2>
      <p>{trimText(blog.meta_description || blog.blogDescription || blog.bloghtml, 180)}</p>
    </article>)}
    <nav aria-label="Article pages">
      {c.page > 1 && <Link href={c.path + (c.page > 2 ? `?page=${c.page - 1}` : '')}>Previous page</Link>}
      {' '}{c.page < c.pages && <Link href={`${c.path}?page=${c.page + 1}`}>Next page</Link>}
    </nav>
  </main>;
}
