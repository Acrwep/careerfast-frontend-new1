import JobDetails from '@/JobPortal/JobDetails';
import { fetchJobForSEO } from '@/utils/seo-fetch';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const jobId = slug.split("-").pop();
  
  const job = await fetchJobForSEO(jobId);
  
  if (!job) {
    return {
      title: "Internship Not Found | CareerFast",
      description: "The requested internship listing could not be found."
    };
  }

  const siteName = 'CareerFast';
  const fullTitle = `${job.job_title} Internship at ${job.company_name} | ${siteName}`;
  const cleanDescription = job.seo_description || (job.job_description ? 
    job.job_description.replace(/<[^>]*>?/gm, '').substring(0, 200) : 
    `Apply for ${job.job_title} internship at ${job.company_name}. Build your career with top companies on CareerFast.`);

  return {
    title: fullTitle,
    description: cleanDescription,
    openGraph: {
      title: fullTitle,
      description: cleanDescription,
      url: `https://careerfast.in/internship-details/${slug}`,
      siteName: siteName,
      images: [
        {
          url: job.company_logo || "https://careerfast.in/og-image.png",
          width: 800,
          height: 600,
          alt: job.company_name,
        },
      ],
      locale: "en_US",
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: cleanDescription,
      images: [job.company_logo || "https://careerfast.in/og-image.png"],
    },
    alternates: {
      canonical: `https://careerfast.in/internship-details/${slug}`,
    },
  };
}

export default async function Page({ params }) {
  const { slug } = await params;
  const jobId = slug.split("-").pop();
  
  const job = await fetchJobForSEO(jobId);

  const jsonLd = job ? {
    "@context": "https://schema.org/",
    "@type": "JobPosting",
    "title": job.job_title,
    "description": job.job_description,
    "identifier": {
      "@type": "PropertyValue",
      "name": job.company_name,
      "value": job.id
    },
    "datePosted": job.created_at,
    "validThrough": new Date(new Date(job.created_at).getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    "employmentType": "INTERN",
    "hiringOrganization": {
      "@type": "Organization",
      "name": job.company_name,
      "sameAs": "https://careerfast.in",
      "logo": job.company_logo
    },
    "jobLocation": {
      "@type": "Place",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": job.work_location,
        "addressCountry": "IN"
      }
    }
  } : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <JobDetails initialData={job} serverSlug={slug} />
    </>
  );
}

