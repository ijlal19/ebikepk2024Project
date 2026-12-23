import AllUsedBikeComp from "@/ebikeWeb/pageLayouts/all-used-bikes/index";

type UsedBikesPageContentProps = {
  allUsedBike: any;
  listingPath?: string;
  urlSlugs?: any;
  initialFilters?: Record<string,any>;
  jsonLd: Record<string, any>;
  listingHeading: string;
  listingSubheading: string;
  seoHeading: string;
  seoIntro: string;
  seoSections: Array<{ heading: string; body: string }>;
  seoLinks: Array<{ label: string; href: string }>;
  faqs: Array<{ question: string; answer: string }>;
  hideSidebar?: boolean;
  hidePriceTable?: boolean;
};

export default function UsedBikesPageContent({
  allUsedBike,
  initialFilters = {},
  urlSlugs = {},
  listingPath = "/used-bikes",
  jsonLd,
  listingHeading,
  listingSubheading,
  seoHeading,
  seoIntro,
  seoSections,
  seoLinks,
  faqs,
  hideSidebar = false,
  hidePriceTable = false,
}: UsedBikesPageContentProps) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <AllUsedBikeComp
        _allUsedBike={allUsedBike}
        initialFilters={initialFilters}
        urlSlugs={urlSlugs}
        listingPath={listingPath}
        pageHeading={listingHeading}
        pageSubheading={listingSubheading}
        seoHeading={seoHeading}
        seoIntro={seoIntro}
        seoSections={seoSections}
        seoLinks={seoLinks}
        faqs={faqs}
        hideSidebar={hideSidebar}
        hidePriceTable={hidePriceTable}
      />
    </>
  );
}
