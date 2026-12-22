import BlogPostView, { blogPostMetadata } from '../../../blog/[slug]/BlogPostView';

export const revalidate = 86400;

// Built on first visit, then cached.
export function generateStaticParams() {
  return [];
}

type Props = { params: { slug: string } };

export function generateMetadata({ params }: Props) {
  return blogPostMetadata(params.slug, 'th');
}

export default function ThaiBlogPostPage({ params }: Props) {
  return <BlogPostView slug={params.slug} lang="th" />;
}
