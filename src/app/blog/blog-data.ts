import { cache } from 'react';
import { notFound } from 'next/navigation';
import Gconfig from 'globalconfig';
import { filterVisibleBlogs } from '@/ebikeWeb/utils/blogVisibility';

export const getBlogCatalog = cache(async (): Promise<any[]> => {
  const response = await fetch(`${Gconfig.ebikeApi}blog/get-all-blog`, { next: { revalidate: 900 } });
  if (!response.ok) throw new Error(`Failed to fetch blog catalog: ${response.status}`);
  const blogs = await response.json();
  if (!Array.isArray(blogs)) throw new Error('Blog API returned an invalid catalog');
  return filterVisibleBlogs(blogs);
});

export const getPublicBlog = cache(async (id: string) => {
  if (!/^\d+$/.test(id) || !Number.isSafeInteger(Number(id)) || Number(id) <= 0) notFound();
  const response = await fetch(`${Gconfig.ebikeApi}blog/get-blog-by-id/${Number(id)}`, { next: { revalidate: 900 } });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error(`Failed to fetch blog: ${response.status}`);
  const blog = await response.json();
  if (!blog || (typeof blog === 'object' && Object.keys(blog).length === 0)) notFound();
  if (!blog.id || !blog.blogTitle) throw new Error('Blog API returned an invalid article');
  if (String(blog.id) !== String(Number(id))) throw new Error('Blog API returned a different ID');
  if (blog.isHidden === true) notFound();
  return blog;
});
