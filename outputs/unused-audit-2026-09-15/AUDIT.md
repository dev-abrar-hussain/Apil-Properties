# Application unused-code audit — 2026-09-15

Read-only static audit of the current working tree. No application files were changed.

## Reviewed conclusions

- No whole source/component files were flagged by Knip. This does not prove every branch or route is used.
- Keep public/pcm-player.js and public/pcm-worklet.js: both are fetched at runtime by src/app/apilgpt/chat/page.js and src/app/apilgpt/assistant-call/page.js through addWorkletModuleWithFallback. The previous file-only list misclassified these.
- The six scripts/*.test.mjs findings are standalone Node test suites, not application runtime code; retain as tests. They are not wired into package.json scripts.
- Export/type findings mean no detected external consumer, not necessarily unused implementation. Local use and direct imports can make removing a declaration unsafe. Barrel re-exports particularly require this distinction.
- @types/google.maps is also a dependency of @react-google-maps/api; treat its direct declaration as a dependency-placement/redundancy review, not proof the types are unused.
- Prettier may be invoked manually or by an editor; no configured repository invocation was found.

## Knip inventory (raw candidates)

### files: 8

- `public/pcm-player.js:1` — `public/pcm-player.js`
- `public/pcm-worklet.js:1` — `public/pcm-worklet.js`
- `scripts/sitemap-city-routes.test.mjs:1` — `scripts/sitemap-city-routes.test.mjs`
- `scripts/sitemap-common-listing.test.mjs:1` — `scripts/sitemap-common-listing.test.mjs`
- `scripts/sitemap-country-routes.test.mjs:1` — `scripts/sitemap-country-routes.test.mjs`
- `scripts/sitemap-developer-routes.test.mjs:1` — `scripts/sitemap-developer-routes.test.mjs`
- `scripts/sitemap-html.test.mjs:1` — `scripts/sitemap-html.test.mjs`
- `scripts/sitemap-xml-writer.test.mjs:1` — `scripts/sitemap-xml-writer.test.mjs`

### dependencies: 6

- `package.json:18` — `@types/google.maps`
- `package.json:20` — `formik`
- `package.json:27` — `react-icons`
- `package.json:28` — `react-responsive-carousel`
- `package.json:30` — `socket.io-client`
- `package.json:32` — `yup`

### devDependencies: 5

- `package.json:35` — `@eslint/eslintrc`
- `package.json:36` — `@tanstack/eslint-plugin-query`
- `package.json:38` — `@types/axios`
- `package.json:43` — `@types/swiper`
- `package.json:48` — `prettier`

### exports: 160

- `scripts/sitemap-city-routes.mjs:185` — `buildCityRouteGroup`
- `scripts/sitemap-common-listing.mjs:4` — `COMMON_LISTING_HUBS`
- `scripts/sitemap-country-routes.mjs:4` — `COUNTRY_ROUTE_SECTION_ORDER`
- `scripts/sitemap-country-routes.mjs:154` — `buildCountryRouteGroup`
- `src/utils/navigationMenuFetch.ts:444` — `fetchFooterMenus`
- `src/utils/relatedListings.ts:93` — `getPropertyQueryFromPageContext`
- `src/utils/relatedListings.ts:134` — `getProjectQueryFromPageContext`
- `src/utils/relatedListings.ts:209` — `normalizePropertyApiResponse`
- `src/utils/relatedListings.ts:219` — `normalizeProjectApiResponse`
- `src/utils/relatedListings.ts:370` — `buildProjectListingParams`
- `src/utils/relatedListings.ts:563` — `DEFAULT_PROJECT_LIMIT`
- `src/utils/relatedListings.ts:564` — `DEFAULT_PROPERTY_LIMIT`
- `src/utils/relatedListings.ts:565` — `OFFPLAN_STATUS_ID`
- `src/utils/relatedListings.ts:567` — `RENT_PROPERTY_TYPE_ID`
- `src/utils/relatedListings.ts:568` — `RESALE_PROPERTY_TYPE_ID`
- `src/utils/relatedListings.ts:569` — `SALE_PROPERTY_TYPE_ID`
- `src/utils/questionsPageFetch.ts:279` — `getQuestionPageNumber`
- `src/utils/questionsPageFetch.ts:854` — `mapQuestionsToLinks`
- `src/utils/structured-data/index.ts:2` — `IMAGE_BASE_URL`
- `src/utils/structured-data/index.ts:4` — `SITE_URL`
- `src/utils/structured-data/index.ts:6` — `extractYouTubeVideoId`
- `src/utils/structured-data/index.ts:7` — `normalizeSchemaImageUrls`
- `src/utils/structured-data/index.ts:8` — `normalizeUrl`
- `src/utils/structured-data/index.ts:17` — `sanitizeSchemaText`
- `src/utils/structured-data/index.ts:18` — `stripHtml`
- `src/utils/structured-data/index.ts:25` — `formatProjectForItemList`
- `src/utils/structured-data/index.ts:27` — `formatPropertiesForHouseProduct`
- `src/utils/structured-data/index.ts:28` — `formatPropertyForHouseProduct`
- `src/components/charts/index.ts:1` — `AreaChart`
- `src/components/charts/index.ts:2` — `BarChart`
- `src/components/charts/index.ts:4` — `ChartDataTable`
- `src/components/charts/index.ts:5` — `ChartDatasetJsonLd`
- `src/components/charts/index.ts:7` — `PreparedChartRenderer`
- `src/components/charts/index.ts:9` — `ComposedChart`
- `src/components/charts/index.ts:10` — `FlowChart`
- `src/components/charts/index.ts:11` — `LineChart`
- `src/components/charts/index.ts:12` — `OrgChart`
- `src/components/charts/index.ts:13` — `PieChart`
- `src/components/charts/index.ts:14` — `RadarChart`
- `src/components/charts/index.ts:15` — `ScatterChart`
- `src/components/charts/index.ts:17` — `CHART_REGISTRY`
- `src/components/charts/index.ts:18` — `getSupportedChartType`
- `src/components/charts/index.ts:19` — `prepareChart`
- `src/components/charts/index.ts:20` — `prepareChartCollection`
- `src/components/charts/index.ts:21` — `prepareChartCollectionResult`
- `src/components/charts/index.ts:25` — `resolveChartSectionApiData`
- `src/data/countries.ts:182` — `countryPages`
- `src/utils/countryPageFetch.ts:29` — `COUNTRY_PAGE_REVALIDATE`
- `src/utils/countryPageFetch.ts:674` — `mergeCountryApiData`
- `src/utils/commonListingContent.ts:207` — `getApiCategorySlug`
- `src/utils/commonListingContent.ts:326` — `getCommonListingQueryFromPageContext`
- `src/utils/commonListingContent.ts:440` — `normalizeCommonListingContent`
- `src/utils/commonListingContent.ts:858` — `COMMON_LISTING_ENDPOINT`
- `src/utils/propertyPaginationSeo.ts:23` — `PROPERTY_PAGINATION_HERO_DESCRIPTIONS`
- `src/utils/propertyPaginationSeo.ts:31` — `parsePropertyPaginationPage`
- `src/utils/propertyPaginationSeo.ts:41` — `isSecondaryPropertyPaginationPage`
- `src/utils/propertyPaginationSeo.ts:49` — `getPropertyPaginationPageLabel`
- `src/utils/propertyPaginationSeo.ts:64` — `resolvePropertyPaginationHeroDescription`
- `src/utils/projectPaginationSeo.ts:14` — `PROJECTS_PAGE_META_TITLE`
- `src/utils/projectPaginationSeo.ts:16` — `PROJECTS_PAGE_KEYWORDS`
- `src/utils/projectPaginationSeo.ts:18` — `ENGLISH_PROJECT_PAGINATION_HERO_DESCRIPTION`
- `src/utils/projectPaginationSeo.ts:25` — `ARABIC_PROJECTS_PAGE_META_TITLE`
- `src/utils/projectPaginationSeo.ts:27` — `ARABIC_PROJECTS_PAGE_KEYWORDS`
- `src/utils/projectPaginationSeo.ts:29` — `ARABIC_PROJECT_PAGINATION_HERO_DESCRIPTION`
- `src/data/ar/countries.ts:179` — `countryPages`
- `src/utils/arabicFormat.ts:6` — `ARABIC_CURRENCY_SYMBOLS`
- `src/utils/arabicFormat.ts:21` — `toArabicDigits`
- `src/data/blogs.ts:235` — `fetchBlogPreviewItems`
- `src/utils/blogPaginationSeo.ts:11` — `ENGLISH_BLOG_PAGINATION_HERO_DESCRIPTION`
- `src/utils/blogPaginationSeo.ts:14` — `ARABIC_BLOG_PAGINATION_HERO_DESCRIPTION`
- `src/utils/cityPageFetch.ts:214` — `isApiGeneratedCityPage`
- `src/utils/cityPageFetch.ts:361` — `getCityId`
- `src/data/developers.ts:521` — `hasCountryDevelopersHubContent`
- `src/data/developers.ts:851` — `getCountryDevelopersStaticParams`
- `src/utils/countryOffPlanPageFetch.ts:36` — `OFFPLAN_STATUS_ID`
- `src/utils/questionPaginationSeo.ts:14` — `ENGLISH_QUESTION_PAGINATION_HERO_DESCRIPTION`
- `src/utils/questionPaginationSeo.ts:17` — `ARABIC_QUESTION_PAGINATION_HERO_DESCRIPTION`
- `src/data/salePages.ts:70` — `salePages`
- `src/data/salePages.ts:300` — `getCitySalePage`
- `src/utils/videoPaginationSeo.ts:11` — `ENGLISH_VIDEO_PAGINATION_HERO_DESCRIPTION`
- `src/utils/videoPaginationSeo.ts:14` — `ARABIC_VIDEO_PAGINATION_HERO_DESCRIPTION`
- `src/data/services.ts:372` — `getCountryServicesPage`
- `src/data/services.ts:458` — `getCityServicesPage`
- `src/data/services.ts:609` — `getCountryServiceDetailPage`
- `src/data/services.ts:621` — `getCityServiceDetailPage`
- `src/data/services.ts:635` — `resolveCountryServiceDetailPage`
- `src/data/services.ts:649` — `resolveCityServiceDetailPage`
- `src/utils/servicesPageFetch.ts:1080` — `fetchServicesApiPage`
- `src/data/ar/blogs.ts:228` — `fetchBlogPreviewItems`
- `src/data/ar/developers.ts:520` — `hasCountryDevelopersHubContent`
- `src/data/ar/developers.ts:850` — `getCountryDevelopersStaticParams`
- `src/data/ar/services.ts:333` — `getCountryServicesPage`
- `src/data/ar/services.ts:341` — `resolveCountryServicesPage`
- `src/data/ar/services.ts:417` — `getCityServicesPage`
- `src/data/ar/services.ts:434` — `resolveCityServicesPage`
- `src/data/ar/services.ts:453` — `getServiceDetailPage`
- `src/data/ar/services.ts:565` — `getCountryServiceDetailPage`
- `src/data/ar/services.ts:577` — `getCityServiceDetailPage`
- `src/data/ar/services.ts:591` — `resolveCountryServiceDetailPage`
- `src/data/ar/services.ts:603` — `resolveCityServiceDetailPage`
- `src/data/ar/salePages.ts:69` — `salePages`
- `src/data/ar/salePages.ts:206` — `getCountrySalePage`
- `src/data/ar/salePages.ts:298` — `getCitySalePage`
- `src/data/cityCommunities.ts:108` — `getCityCommunitiesPage`
- `src/utils/communityPaginationSeo.ts:6` — `ENGLISH_COMMUNITY_PAGINATION_HERO_DESCRIPTION`
- `src/utils/communityPaginationSeo.ts:9` — `ARABIC_COMMUNITY_PAGINATION_HERO_DESCRIPTION`
- `src/data/saleCategoryPages.ts:72` — `getSaleCategoryDefinition`
- `src/utils/saleCategoryFetch.ts:42` — `fetchCategoryPageListings`
- `src/data/ar/cityCommunities.ts:111` — `getCityCommunitiesPage`
- `src/data/ar/saleCategoryPages.ts:104` — `getSaleCategoryDefinition`
- `src/utils/communityDetailFetch.ts:312` — `fetchCommunityProjects`
- `scripts/sitemap-developer-routes.mjs:62` — `buildAllCountryDeveloperRouteGroups`
- `src/utils/categorySlugResolver.ts:51` — `resolveApiCategoryId`
- `src/utils/structured-data/schemaUrls.ts:54` — `SITE_URL`
- `src/utils/structured-data/schemaUrls.ts:55` — `AR_SITE_URL`
- `src/utils/structured-data/schemaUrls.ts:56` — `IMAGE_BASE_URL`
- `src/utils/structured-data/schemaUrls.ts:60` — `normalizeUrl`
- `src/utils/structured-data/schemaUrls.ts:138` — `extractYouTubeVideoId`
- `src/utils/structured-data/schemaText.ts:47` — `stripHtml`
- `src/utils/structured-data/schemaFormatters.ts:184` — `formatPropertyForHouseProduct`
- `src/utils/structured-data/schemaFormatters.ts:208` — `formatPropertiesForHouseProduct`
- `src/utils/structured-data/schemaFormatters.ts:216` — `formatProjectForItemList`
- `src/components/charts/ChartRenderer.tsx:39` — `normalizeChartMaster`
- `src/components/charts/ChartRenderer.tsx:75` — `getSupportedChartType`
- `src/components/charts/chartRegistry.ts:35` — `CHART_REGISTRY`
- `src/components/charts/chartRegistry.ts:590` — `prepareChartCollection`
- `src/utils/propertyCommunitiesFetch.ts:11` — `buildPropertyCommunitiesQuery`
- `src/components/apil-ui/structured-data/index.ts:1` — `SchemaScript`
- `src/components/apil-ui/structured-data/index.ts:27` — `HouseProductSchema`
- `src/data/pageHeroContent.ts:235` — `getCityQuestionsHubHeroContent`
- `src/data/ar/pageHeroContent.ts:236` — `getCityQuestionsHubHeroContent`
- `src/components/ar_components/apil-ui/structured-data/index.ts:1` — `SchemaScript`
- `src/components/ar_components/apil-ui/structured-data/index.ts:27` — `HouseProductSchema`
- `src/app/(english)/properties/_components/icons/index.tsx:2` — `DropdownIcon`
- `src/components/ar_components/apil-ui/charts/index.ts:1` — `AreaChart`
- `src/components/ar_components/apil-ui/charts/index.ts:2` — `BarChart`
- `src/components/ar_components/apil-ui/charts/index.ts:4` — `ChartDataTable`
- `src/components/ar_components/apil-ui/charts/index.ts:5` — `ChartDatasetJsonLd`
- `src/components/ar_components/apil-ui/charts/index.ts:6` — `ChartRenderer`
- `src/components/ar_components/apil-ui/charts/index.ts:7` — `ComposedChart`
- `src/components/ar_components/apil-ui/charts/index.ts:8` — `FlowChart`
- `src/components/ar_components/apil-ui/charts/index.ts:9` — `LineChart`
- `src/components/ar_components/apil-ui/charts/index.ts:10` — `OrgChart`
- `src/components/ar_components/apil-ui/charts/index.ts:11` — `PieChart`
- `src/components/ar_components/apil-ui/charts/index.ts:12` — `RadarChart`
- `src/components/ar_components/apil-ui/charts/index.ts:13` — `ScatterChart`
- `src/components/en_components/languageSwitcher.tsx:7` — `UkFlagIcon`
- `src/components/en_components/languageSwitcher.tsx:23` — `UaeFlagIcon`
- `src/components/charts/utils.ts:181` — `resolveSharedSeriesFormat`
- `src/components/charts/utils.ts:285` — `buildComposedChartDatasetSchema`
- `src/components/charts/utils.ts:367` — `buildScatterChartDatasetSchema`
- `src/components/charts/utils.ts:461` — `buildRadarChartDatasetSchema`
- `src/components/charts/utils.ts:524` — `buildPieChartDatasetSchema`
- `src/components/charts/utils.ts:587` — `buildAreaChartDatasetSchema`
- `src/components/apil-ui/structured-data/HouseProductSchema.tsx:96` — `default`
- `src/components/ar_components/apil-ui/structured-data/HouseProductSchema.tsx:99` — `default`
- `src/components/ar_components/apil-ui/charts/ChartRenderer.tsx:42` — `normalizeChartMaster`
- `src/components/ar_components/apil-ui/charts/utils.ts:36` — `slugify`
- `src/components/ar_components/apil-ui/charts/utils.ts:43` — `humanizeChartName`
- `src/components/ar_components/apil-ui/charts/utils.ts:79` — `parseChartNumber`

### types: 193

- `src/utils/navigationMenuFetch.ts:17` — `DynamicNavigationGroup`
- `src/utils/structured-data/index.ts:31` — `BreadcrumbInput`
- `src/utils/structured-data/index.ts:32` — `FAQSchemaInput`
- `src/utils/structured-data/index.ts:33` — `FormattedBreadcrumbItem`
- `src/utils/structured-data/index.ts:34` — `FormattedItemListItem`
- `src/utils/structured-data/index.ts:35` — `ItemListInput`
- `src/utils/structured-data/index.ts:36` — `ProjectSchemaInput`
- `src/utils/structured-data/index.ts:37` — `PropertySchemaInput`
- `src/utils/structured-data/index.ts:44` — `PropertyPaginationSchemaState`
- `src/components/charts/index.ts:28` — `ChartCollectionPreparation`
- `src/components/charts/index.ts:29` — `ChartPreparationResult`
- `src/components/charts/index.ts:30` — `ChartRegistryDefinition`
- `src/components/charts/index.ts:31` — `ChartRejectionReason`
- `src/components/charts/index.ts:32` — `PreparedChart`
- `src/components/charts/index.ts:34` — `SupportedChartType`
- `src/components/charts/index.ts:36` — `ChartRendererProps`
- `src/components/charts/index.ts:37` — `PreparedChartRendererProps`
- `src/components/charts/index.ts:39` — `ChartSectionContent`
- `src/components/charts/index.ts:39` — `ChartsSectionProps`
- `src/components/charts/index.ts:41` — `BaseChartProps`
- `src/components/charts/index.ts:43` — `ChartData`
- `src/components/charts/index.ts:44` — `ChartDataTableMode`
- `src/components/charts/index.ts:46` — `ChartSectionApiGroup`
- `src/components/charts/index.ts:48` — `ChartRow`
- `src/components/charts/index.ts:49` — `ChartSeries`
- `src/components/charts/index.ts:50` — `ChartValue`
- `src/components/charts/index.ts:51` — `OrgChartEdge`
- `src/components/charts/index.ts:52` — `OrgChartNode`
- `src/components/charts/index.ts:53` — `OrgChartNodeData`
- `src/data/countries.ts:57` — `OffPlanCountryData`
- `src/data/countries.ts:98` — `ResaleCountryData`
- `src/utils/commonListingContent.ts:17` — `CommonListingLocationLevel`
- `src/data/ar/countries.ts:55` — `OffPlanCountryData`
- `src/data/ar/countries.ts:96` — `ResaleCountryData`
- `src/data/developers.ts:38` — `DeveloperLogoCard`
- `src/data/developers.ts:46` — `DeveloperContentBlock`
- `src/data/salePages.ts:20` — `SalePageScope`
- `src/data/ar/developers.ts:37` — `DeveloperLogoCard`
- `src/data/ar/developers.ts:45` — `DeveloperContentBlock`
- `src/data/ar/services.ts:72` — `CountryServicesPageData`
- `src/data/ar/salePages.ts:19` — `SalePageScope`
- `src/utils/communityDetailFetch.ts:10` — `CommunityVideoData`
- `src/utils/communityDetailFetch.ts:84` — `CommunityContentBlock`
- `src/utils/structured-data/schemaFormatters.ts:37` — `PropertySchemaInput`
- `src/components/charts/ChartRenderer.tsx:76` — `ChartMasterApiItem`
- `src/components/charts/ChartRenderer.tsx:76` — `SupportedChartType`
- `src/components/charts/chartRegistry.ts:30` — `ChartRegistryDefinition`
- `src/components/charts/chartRegistry.ts:80` — `ChartRejectionReason`
- `src/components/charts/chartRegistry.ts:594` — `ChartMasterApiItem`
- `src/components/apil-ui/structured-data/index.ts:2` — `SchemaScriptProps`
- `src/components/apil-ui/structured-data/index.ts:6` — `CollectionPageBreadcrumbItem`
- `src/components/apil-ui/structured-data/index.ts:7` — `CollectionPageSchemaProps`
- `src/components/apil-ui/structured-data/index.ts:11` — `WebPageSchemaProps`
- `src/components/apil-ui/structured-data/index.ts:15` — `BreadcrumbListItem`
- `src/components/apil-ui/structured-data/index.ts:16` — `BreadcrumbListSchemaProps`
- `src/components/apil-ui/structured-data/index.ts:21` — `ItemListSchemaItem`
- `src/components/apil-ui/structured-data/index.ts:22` — `ItemListSchemaItemType`
- `src/components/apil-ui/structured-data/index.ts:23` — `ItemListSchemaLocation`
- `src/components/apil-ui/structured-data/index.ts:24` — `ItemListSchemaProps`
- `src/components/apil-ui/structured-data/index.ts:29` — `HouseProductAddress`
- `src/components/apil-ui/structured-data/index.ts:30` — `HouseProductArea`
- `src/components/apil-ui/structured-data/index.ts:31` — `HouseProductItem`
- `src/components/apil-ui/structured-data/index.ts:32` — `HouseProductSchemaProps`
- `src/components/apil-ui/structured-data/index.ts:36` — `FAQPageSchemaItem`
- `src/components/apil-ui/structured-data/index.ts:36` — `FAQPageSchemaProps`
- `src/components/apil-ui/structured-data/index.ts:40` — `PlaceSchemaAddress`
- `src/components/apil-ui/structured-data/index.ts:41` — `PlaceSchemaGeo`
- `src/components/apil-ui/structured-data/index.ts:42` — `PlaceSchemaProps`
- `src/components/apil-ui/structured-data/index.ts:46` — `CitySchemaGeo`
- `src/components/apil-ui/structured-data/index.ts:46` — `CitySchemaProps`
- `src/components/apil-ui/structured-data/index.ts:49` — `ServiceSchemaProps`
- `src/components/apil-ui/structured-data/index.ts:52` — `VideoObjectSchemaProps`
- `src/components/ar_components/apil-ui/structured-data/index.ts:2` — `SchemaScriptProps`
- `src/components/ar_components/apil-ui/structured-data/index.ts:6` — `CollectionPageBreadcrumbItem`
- `src/components/ar_components/apil-ui/structured-data/index.ts:7` — `CollectionPageSchemaProps`
- `src/components/ar_components/apil-ui/structured-data/index.ts:11` — `WebPageSchemaProps`
- `src/components/ar_components/apil-ui/structured-data/index.ts:15` — `BreadcrumbListItem`
- `src/components/ar_components/apil-ui/structured-data/index.ts:16` — `BreadcrumbListSchemaProps`
- `src/components/ar_components/apil-ui/structured-data/index.ts:21` — `ItemListSchemaItem`
- `src/components/ar_components/apil-ui/structured-data/index.ts:22` — `ItemListSchemaItemType`
- `src/components/ar_components/apil-ui/structured-data/index.ts:23` — `ItemListSchemaLocation`
- `src/components/ar_components/apil-ui/structured-data/index.ts:24` — `ItemListSchemaProps`
- `src/components/ar_components/apil-ui/structured-data/index.ts:29` — `HouseProductAddress`
- `src/components/ar_components/apil-ui/structured-data/index.ts:30` — `HouseProductArea`
- `src/components/ar_components/apil-ui/structured-data/index.ts:31` — `HouseProductItem`
- `src/components/ar_components/apil-ui/structured-data/index.ts:32` — `HouseProductSchemaProps`
- `src/components/ar_components/apil-ui/structured-data/index.ts:36` — `FAQPageSchemaItem`
- `src/components/ar_components/apil-ui/structured-data/index.ts:36` — `FAQPageSchemaProps`
- `src/components/ar_components/apil-ui/structured-data/index.ts:40` — `PlaceSchemaAddress`
- `src/components/ar_components/apil-ui/structured-data/index.ts:41` — `PlaceSchemaGeo`
- `src/components/ar_components/apil-ui/structured-data/index.ts:42` — `PlaceSchemaProps`
- `src/components/ar_components/apil-ui/structured-data/index.ts:46` — `CitySchemaGeo`
- `src/components/ar_components/apil-ui/structured-data/index.ts:46` — `CitySchemaProps`
- `src/components/ar_components/apil-ui/structured-data/index.ts:49` — `ServiceSchemaProps`
- `src/components/ar_components/apil-ui/structured-data/index.ts:52` — `VideoObjectSchemaProps`
- `src/components/ar_components/apil-ui/charts/index.ts:14` — `ChartMasterApiItem`
- `src/components/ar_components/apil-ui/charts/index.ts:14` — `SupportedChartType`
- `src/components/ar_components/apil-ui/charts/index.ts:16` — `BaseChartProps`
- `src/components/ar_components/apil-ui/charts/index.ts:17` — `ChartApiResponse`
- `src/components/ar_components/apil-ui/charts/index.ts:18` — `ChartData`
- `src/components/ar_components/apil-ui/charts/index.ts:19` — `ChartDataTableMode`
- `src/components/ar_components/apil-ui/charts/index.ts:20` — `ChartRow`
- `src/components/ar_components/apil-ui/charts/index.ts:21` — `ChartSeries`
- `src/components/ar_components/apil-ui/charts/index.ts:22` — `ChartValue`
- `src/components/apil-ui/structured-data/HouseProductSchema.tsx:4` — `HouseProductAddress`
- `src/components/apil-ui/structured-data/HouseProductSchema.tsx:11` — `HouseProductArea`
- `src/components/apil-ui/structured-data/HouseProductSchema.tsx:16` — `HouseProductItem`
- `src/components/apil-ui/structured-data/HouseProductSchema.tsx:32` — `HouseProductSchemaProps`
- `src/components/ar_components/apil-ui/structured-data/HouseProductSchema.tsx:4` — `HouseProductAddress`
- `src/components/ar_components/apil-ui/structured-data/HouseProductSchema.tsx:11` — `HouseProductArea`
- `src/components/ar_components/apil-ui/structured-data/HouseProductSchema.tsx:16` — `HouseProductItem`
- `src/components/ar_components/apil-ui/structured-data/HouseProductSchema.tsx:32` — `HouseProductSchemaProps`
- `src/types/property.ts:86` — `ITestimonial`
- `src/types/property.ts:98` — `ITestimonialsResponse`
- `src/types/property.ts:102` — `IAgentResponse`
- `src/types/property.ts:113` — `IPropertyStatusResponse`
- `src/types/property.ts:117` — `IHeader`
- `src/types/property.ts:123` — `IRent`
- `src/types/property.ts:131` — `IRentProcess`
- `src/types/property.ts:136` — `IRentConsider`
- `src/types/property.ts:146` — `IRentCommunity`
- `src/types/property.ts:153` — `IFAQ`
- `src/types/property.ts:159` — `IOffPlan`
- `src/types/property.ts:167` — `IOffPlanWhyBuy`
- `src/types/property.ts:173` — `IOffPlanBest`
- `src/types/property.ts:178` — `IOffPlanType`
- `src/types/property.ts:186` — `IOffPlanBuy`
- `src/types/property.ts:195` — `IPropertyDetail`
- `src/types/property.ts:211` — `ISeoData`
- `src/types/property.ts:218` — `IPropertyDetailResponse`
- `src/types/homePage.ts:49` — `IHomePageData`
- `src/types/city.ts:3` — `ICityCategoryBedroom`
- `src/types/city.ts:52` — `ICityCategoryBedroomResponse`
- `src/types/questions.ts:45` — `IQuestionCategoryApiResponse`
- `src/types/video.ts:5` — `IVideoSeoData`
- `src/types/video.ts:12` — `ITitleDescription`
- `src/types/video.ts:17` — `IVideoFaq`
- `src/types/video.ts:23` — `IVideoTag`
- `src/types/video.ts:30` — `IVideoLocationTag`
- `src/types/video.ts:62` — `IVideoLinkItem`
- `src/types/video.ts:68` — `IVideoMeta`
- `src/types/video.ts:79` — `IVideoLinks`
- `src/utils/countryVideosPageFetch.ts:73` — `VideoPagination`
- `src/types/common.ts:15` — `ISeoMetaFaq`
- `src/types/common.ts:44` — `IBedroom`
- `src/app/(english)/best-project/BestProjectContent.tsx:53` — `SoldPriceByYear`
- `src/types/mortgage.ts:6` — `MortgageItem`
- `src/types/mortgage.ts:14` — `ISeoData`
- `src/types/mortgage.ts:21` — `Header`
- `src/types/mortgage.ts:28` — `Need`
- `src/types/mortgage.ts:33` — `NeedItem`
- `src/types/mortgage.ts:40` — `Sure`
- `src/types/mortgage.ts:47` — `FAQ`
- `src/types/apilgpt/qaResponse.ts:3` — `Category`
- `src/types/apilgpt/qaResponse.ts:13` — `Faq`
- `src/app/(arabic)/ar/best-project/BestProjectContent.tsx:53` — `SoldPriceByYear`
- `src/utils/countrySalePageFetch.ts:14` — `ApiBackedSalePageData`
- `src/data/transactionCategoryPages.ts:22` — `TransactionLocationLevel`
- `src/data/ar/transactionCategoryPages.ts:22` — `TransactionLocationLevel`
- `src/data/communityDetails.ts:15` — `CommunityStatItem`
- `src/data/ar/communityDetails.ts:15` — `CommunityStatItem`
- `src/types/country.ts:1` — `ICountryPageSeoData`
- `src/types/country.ts:8` — `ICountryPageFaq`
- `src/components/charts/types.ts:1` — `ChartValue`
- `src/components/charts/types.ts:153` — `NormalizedRow`
- `src/components/charts/BlogChartsSection.tsx:3` — `BlogChartMasterData`
- `src/components/charts/BlogChartsSection.tsx:4` — `BlogChartsSectionProps`
- `src/components/charts/ChartsSection.tsx:15` — `ChartSectionContent`
- `src/components/apil-ui/seo/FAQSection.tsx:11` — `FAQItem`
- `src/components/apil-ui/developers/DeveloperLogoGrid.tsx:5` — `DeveloperLogoCard`
- `src/types/videoCategory.ts:3` — `IVideoCategory`
- `src/server/country-code.ts:3` — `ICountryCode`
- `src/server/category.ts:3` — `ICategory`
- `src/components/ar_components/apil-ui/seo/FAQSection.tsx:11` — `FAQItem`
- `src/components/ar_components/apil-ui/developers/DeveloperLogoGrid.tsx:5` — `DeveloperLogoCard`
- `src/components/apil-ui/templates/CategoryPageTemplate.tsx:34` — `CategoryTemplatePageData`
- `src/components/ar_components/apil-ui/templates/CategoryPageTemplate.tsx:39` — `CategoryTemplatePageData`
- `src/types/propertyCommunities.ts:1` — `PropertyCommunityItem`
- `src/types/propertyCommunities.ts:8` — `CategoryItem`
- `src/types/propertyCommunities.ts:15` — `UsefulLinkItem`
- `src/types/propertyCommunities.ts:48` — `PropertyCommunitiesApiResponse`
- `src/components/apil-ui/structured-data/BreadcrumbListSchema.tsx:3` — `BreadcrumbListItem`
- `src/components/apil-ui/structured-data/ItemListSchema.tsx:19` — `ItemListSchemaPostalAddress`
- `src/components/apil-ui/structured-data/ItemListSchema.tsx:26` — `ItemListSchemaQuantitativeValue`
- `src/components/apil-ui/structured-data/FAQPageSchema.tsx:3` — `FAQPageSchemaItem`
- `src/components/ar_components/apil-ui/structured-data/BreadcrumbListSchema.tsx:3` — `BreadcrumbListItem`
- `src/components/ar_components/apil-ui/structured-data/ItemListSchema.tsx:19` — `ItemListSchemaPostalAddress`
- `src/components/ar_components/apil-ui/structured-data/ItemListSchema.tsx:26` — `ItemListSchemaQuantitativeValue`
- `src/components/ar_components/apil-ui/structured-data/FAQPageSchema.tsx:3` — `FAQPageSchemaItem`
- `src/components/ar_components/apil-ui/charts/types.ts:1` — `ChartValue`
- `src/components/ar_components/apil-ui/charts/types.ts:3` — `ChartSeries`
- `src/components/ar_components/apil-ui/charts/types.ts:61` — `NormalizedRow`
- `src/utils/navigationMenuSchema.ts:6` — `NavigationSchemaEntry`

### unlisted: 1

- `postcss.config.mjs:1` — `postcss-load-config`

### unresolved: 0


The postcss-load-config finding is a JSDoc type import in postcss.config.mjs, not a runtime import.

## TypeScript unused declarations

Command: `npx tsc --noEmit --incremental false --noUnusedLocals --noUnusedParameters --pretty false`. These diagnostics do not imply whole files are unused.

```text
src/app/(arabic)/ar/best-project/BestProjectContent.tsx(147,10): error TS6133: 'strategyToLabel' is declared but its value is never read.
src/app/(arabic)/ar/best-project/BestProjectContent.tsx(167,10): error TS6133: 'activeStrategy' is declared but its value is never read.
src/app/(arabic)/ar/interior-design/configurator/components/TrackingStep.tsx(87,19): error TS6133: 'isPending' is declared but its value is never read.
src/app/(arabic)/ar/projects/[slug]/master-plan/page.tsx(152,9): error TS6133: 'brochure' is declared but its value is never read.
src/app/(arabic)/ar/projects/[slug]/page.tsx(135,10): error TS6133: 'getEntitySlug' is declared but its value is never read.
src/app/(arabic)/ar/projects/[slug]/payment-plan/page.tsx(14,7): error TS6133: 'imgBase' is declared but its value is never read.
src/app/(english)/best-project/BestProjectContent.tsx(147,10): error TS6133: 'strategyToLabel' is declared but its value is never read.
src/app/(english)/best-project/BestProjectContent.tsx(167,10): error TS6133: 'activeStrategy' is declared but its value is never read.
src/app/(english)/best-real-estate-agent-dubai/BestRealEstateAgentContent.tsx(84,7): error TS6133: 'paragraphsOrNA' is declared but its value is never read.
src/app/(english)/interior-design/configurator/components/TrackingStep.tsx(87,19): error TS6133: 'isPending' is declared but its value is never read.
src/app/(english)/projects/[slug]/master-plan/page.tsx(151,9): error TS6133: 'brochure' is declared but its value is never read.
src/app/(english)/projects/[slug]/page.tsx(124,10): error TS6133: 'getEntitySlug' is declared but its value is never read.
src/app/(english)/projects/[slug]/payment-plan/page.tsx(14,7): error TS6133: 'imgBase' is declared but its value is never read.
src/components/apil-ui/services/ServiceDetailPageTemplate.tsx(49,7): error TS6133: 'serviceIcons' is declared but its value is never read.
src/components/apil-ui/templates/TransactionPageTemplate.tsx(60,3): error TS6133: 'apiContentBacked' is declared but its value is never read.
src/components/apil-ui/videos/CountryVideoCategoryPageTemplate.tsx(42,10): error TS6133: 'formatSchemaDuration' is declared but its value is never read.
src/components/apil-ui/videos/CountryVideosPageTemplate.tsx(110,10): error TS6133: 'formatSchemaDuration' is declared but its value is never read.
src/components/ar_components/apil-ui/country/offplan/OffPlanCountryTemplate.tsx(71,10): error TS6133: 'getFeaturedProjectHeading' is declared but its value is never read.
src/components/ar_components/apil-ui/services/ServiceDetailPageTemplate.tsx(47,7): error TS6133: 'serviceIcons' is declared but its value is never read.
src/components/ar_components/apil-ui/templates/TransactionPageTemplate.tsx(56,3): error TS6133: 'apiContentBacked' is declared but its value is never read.
src/components/ar_components/apil-ui/videos/CountryVideoCategoryPageTemplate.tsx(40,10): error TS6133: 'formatSchemaDuration' is declared but its value is never read.
src/components/ar_components/apil-ui/videos/CountryVideosPageTemplate.tsx(111,10): error TS6133: 'formatSchemaDuration' is declared but its value is never read.
src/components/ar_components/navigationbar.tsx(38,7): error TS6133: 'ARABIC_LABELS' is declared but its value is never read.
src/components/ar_components/navigationbar.tsx(80,7): error TS6133: 'ARABIC_COUNTRY_LABELS' is declared but its value is never read.
src/components/ar_components/project/ProjectHero.tsx(158,3): error TS6133: 'onDownloadBrochure' is declared but its value is never read.
src/components/ar_components/project/ProjectHero.tsx(426,3): error TS6133: 'paymentPlan' is declared but its value is never read.
src/components/ar_components/property/Mcalculator.tsx(119,9): error TS6133: 'convertCurrency' is declared but its value is never read.
src/components/ar_components/property/PropertyTitle.tsx(38,9): error TS6133: 'convertedPrice' is declared but its value is never read.
src/components/ar_components/property/PropertyTitle.tsx(45,9): error TS6133: 'convertedRealEstateAgencyFee' is declared but its value is never read.
src/components/ar_components/property/PropertyTitle.tsx(51,9): error TS6133: 'convertedDldFee' is declared but its value is never read.
src/components/ar_components/property/PropertyTitle.tsx(55,9): error TS6133: 'convertedRegistrationTrusteeFee' is declared but its value is never read.
src/components/ar_components/property/PropertyTitle.tsx(65,9): error TS6133: 'convertedTotalUpfrontCosts' is declared but its value is never read.
src/components/en_components/project/ProjectHero.tsx(159,3): error TS6133: 'onDownloadBrochure' is declared but its value is never read.
src/components/en_components/project/ProjectHero.tsx(446,3): error TS6133: 'paymentPlan' is declared but its value is never read.
src/data/ar/developers.ts(346,10): error TS6133: 'getDeveloperSeoBlocks' is declared but its value is never read.
src/data/ar/developers.ts(395,10): error TS6133: 'getDeveloperContentBlocks' is declared but its value is never read.
src/data/developers.ts(347,10): error TS6133: 'getDeveloperSeoBlocks' is declared but its value is never read.
src/data/developers.ts(396,10): error TS6133: 'getDeveloperContentBlocks' is declared but its value is never read.
src/utils/countryPageFetch.ts(580,16): error TS6133: 'filterServiceCardsByCommonListing' is declared but its value is never read.
src/utils/countryVideosPageFetch.ts(1318,65): error TS6133: 'commonContent' is declared but its value is never read.
src/utils/countryVideosPageFetch.ts(1433,65): error TS6133: 'commonContent' is declared but its value is never read.
src/utils/relatedListings.ts(153,3): error TS6133: 'transactionType' is declared but its value is never read.
src/utils/servicesPageFetch.ts(764,3): error TS6133: 'countrySlug' is declared but its value is never read.
```

## Public assets with no static URL or basename match

147 candidates; 34.05 MiB. CMS/API payloads, constructed paths, external links and production requests were not inspected. These are low-confidence candidates.

- `public/assets/images/reviewvideo.png` — 3,650,526 bytes
- `public/assets/images/about.png` — 2,190,828 bytes
- `public/assets/images/pjcommunity.png` — 1,346,055 bytes
- `public/assets/images/Mask Group 389.png` — 1,340,184 bytes
- `public/assets/images/Mask Group 390.png` — 1,340,184 bytes
- `public/assets/images/Mask Group 388.png` — 1,325,065 bytes
- `public/assets/images/Mask Group 387.png` — 1,325,065 bytes
- `public/assets/images/location_header.png` — 1,126,160 bytes
- `public/assets/images/rvideo.png` — 1,080,277 bytes
- `public/assets/images/Image 25.png` — 905,762 bytes
- `public/assets/images/mortgage.png` — 857,241 bytes
- `public/assets/banners/rent-page/rent.png` — 761,735 bytes
- `public/assets/images/Group 43234.png` — 736,808 bytes
- `public/assets/images/Group 43233.png` — 736,808 bytes
- `public/assets/images/jumeirah_asora.png` — 700,983 bytes
- `public/assets/images/insite.png` — 657,850 bytes
- `public/assets/images/upcp3.png` — 645,647 bytes
- `public/assets/images/Maskg10.png` — 594,364 bytes
- `public/assets/images/Creek Harbour1.png` — 585,752 bytes
- `public/assets/images/maskgroup2.png` — 581,889 bytes
- `public/assets/banners/buy-page/buy.png` — 560,277 bytes
- `public/assets/images/upcp1.png` — 538,726 bytes
- `public/assets/images/Mask Group 399.png` — 510,505 bytes
- `public/assets/images/Mask Group 398.png` — 510,505 bytes
- `public/assets/images/floorplan.png` — 477,718 bytes
- `public/assets/images/lup-2.png` — 468,331 bytes
- `public/assets/images/lup-1.png` — 468,331 bytes
- `public/assets/images/9366.png` — 410,914 bytes
- `public/assets/images/upcp2.png` — 406,540 bytes
- `public/assets/images/sarah.png` — 404,187 bytes
- `public/assets/images/office1.png` — 400,740 bytes
- `public/assets/images/office2.png` — 400,740 bytes
- `public/assets/images/office3.png` — 400,740 bytes
- `public/assets/images/dev-1.png` — 379,879 bytes
- `public/assets/images/Downtown1.png` — 369,321 bytes
- `public/assets/images/school1.png` — 351,575 bytes
- `public/assets/images/Partner-APIL.png` — 337,315 bytes
- `public/assets/images/comm-new.png` — 324,201 bytes
- `public/assets/images/maria.png` — 320,140 bytes
- `public/assets/images/waleed.png` — 313,569 bytes
- `public/assets/images/dev-2.png` — 302,599 bytes
- `public/assets/images/samir.png` — 273,051 bytes
- `public/assets/images/Mask Group 264.png` — 237,122 bytes
- `public/assets/images/ppi1.png` — 237,122 bytes
- `public/assets/images/brokerbg.png` — 236,428 bytes
- `public/assets/images/lup-6.png` — 217,688 bytes
- `public/assets/images/Group 43211.png` — 216,163 bytes
- `public/assets/images/Group 43212.png` — 216,163 bytes
- `public/assets/images/lup-3.png` — 214,689 bytes
- `public/assets/images/toggle3.webp` — 156,260 bytes
- `public/assets/images/community1.png` — 152,757 bytes
- `public/assets/images/buypage.jpg` — 151,536 bytes
- `public/assets/images/dev-4.png` — 151,422 bytes
- `public/assets/images/dev-3.png` — 147,865 bytes
- `public/assets/images/Charbour.png` — 143,036 bytes
- `public/assets/images/leadform.webp` — 141,586 bytes
- `public/assets/images/DHE.png` — 134,024 bytes
- `public/assets/images/ppi2.png` — 133,806 bytes
- `public/assets/images/Dmarina.png` — 132,750 bytes
- `public/assets/images/popupimg.webp` — 131,684 bytes
- `public/assets/images/lup-5.png` — 122,975 bytes
- `public/assets/images/toggle1.webp` — 103,476 bytes
- `public/assets/images/ppi3.png` — 100,592 bytes
- `public/assets/images/toggle2.webp` — 90,164 bytes
- `public/assets/images/broker.png` — 61,472 bytes
- `public/assets/icons/hover.svg` — 54,658 bytes
- `public/assets/images/propertybg.webp` — 52,740 bytes
- `public/assets/images/graphic-dashes-home1.png` — 50,057 bytes
- `public/assets/images/vt1.png` — 36,430 bytes
- `public/assets/images/preview.webp` — 35,424 bytes
- `public/assets/images/avatar.png` — 27,504 bytes
- `public/voice.html` — 25,815 bytes
- `public/assets/icons/subsription-man.svg` — 23,967 bytes
- `public/assets/images/Skyline.png` — 22,166 bytes
- `public/assets/images/Repeat Grid 62.svg` — 22,037 bytes
- `public/assets/images/subsription-man.png` — 18,929 bytes
- `public/assets/images/Union 513.png` — 18,431 bytes
- `public/assets/images/Union 512.png` — 18,431 bytes
- `public/assets/images/review1.webp` — 18,070 bytes
- `public/assets/images/Repeatgrid.webp` — 16,686 bytes
- `public/assets/images/review4.webp` — 16,680 bytes
- `public/assets/images/dev-vector1.png` — 15,212 bytes
- `public/assets/images/rentorbuy.png` — 14,762 bytes
- `public/assets/images/agent.png` — 14,051 bytes
- `public/assets/images/school.svg` — 12,594 bytes
- `public/assets/images/review2.webp` — 11,514 bytes
- `public/assets/images/review3.webp` — 9,730 bytes
- `public/assets/images/preloader.webp` — 9,038 bytes
- `public/assets/images/Emmar.png` — 7,097 bytes
- `public/assets/images/contact-vector.png` — 7,078 bytes
- `public/assets/images/DefaultPropertyImage.png` — 6,438 bytes
- `public/assets/images/360 View1.png` — 6,368 bytes
- `public/assets/images/Vector.png` — 5,287 bytes
- `public/assets/images/Mask Group 254.png` — 4,437 bytes
- `public/assets/images/Mask Group 253.png` — 4,437 bytes
- `public/assets/icons/Illustrator.svg` — 4,337 bytes
- `public/assets/images/Vector2.png` — 4,159 bytes
- `public/assets/icons/Fav.svg` — 3,357 bytes
- `public/assets/images/Neighbourhood.svg` — 3,059 bytes
- `public/assets/images/b8ab436d-98d1-417a-a253-7a25ca09aef2.png` — 2,852 bytes
- `public/assets/images/b8ab436d-98d1-417a-a253-7a25ca09aef2 2.png` — 2,852 bytes
- `public/assets/images/1329d38d-2c7e-403e-b9b4-2aef303affb6.png` — 2,319 bytes
- `public/assets/images/1329d38d-2c7e-403e-b9b4-2aef303affb6 2.png` — 2,319 bytes
- `public/assets/images/82bc01ba-e325-4a4e-b48a-70c197e493ae.png` — 1,929 bytes
- `public/assets/images/82bc01ba-e325-4a4e-b48a-70c197e493ae 2.png` — 1,929 bytes
- `public/assets/images/6afa4d92-7e85-483b-92de-2c8a80f0a8a6.png` — 1,924 bytes
- `public/assets/images/6afa4d92-7e85-483b-92de-2c8a80f0a8a6 2.png` — 1,924 bytes
- `public/assets/images/Play Button.png` — 1,562 bytes
- `public/assets/images/Kids Park 2.png` — 1,419 bytes
- `public/next.svg` — 1,375 bytes
- `public/assets/images/Group 28229.png` — 1,313 bytes
- `public/assets/images/Sport Courts 2.png` — 1,282 bytes
- `public/assets/images/Swimming Pool 2.png` — 1,251 bytes
- `public/assets/images/Call Me.png` — 1,245 bytes
- `public/assets/icons/Bed.svg` — 1,219 bytes
- `public/assets/images/Nurseries 2.png` — 1,080 bytes
- `public/assets/images/Restaurant 2.png` — 1,070 bytes
- `public/assets/images/Supermarkets 2.png` — 1,063 bytes
- `public/globe.svg` — 1,035 bytes
- `public/assets/images/BBQ Areas 2.png` — 1,020 bytes
- `public/assets/images/Sports Facility 2.png` — 991 bytes
- `public/assets/images/360View.png` — 966 bytes
- `public/assets/images/Instagram.png` — 925 bytes
- `public/assets/images/Jogging Trail 2.png` — 919 bytes
- `public/assets/images/Fitness Center 2.png` — 916 bytes
- `public/assets/images/Emai.png` — 898 bytes
- `public/assets/images/call1.png` — 884 bytes
- `public/assets/images/Hotels 2.png` — 841 bytes
- `public/assets/images/Shopping Mall 2.png` — 799 bytes
- `public/assets/images/twitter.png` — 798 bytes
- `public/assets/icons/Slide Right.svg` — 751 bytes
- `public/assets/icons/Slide Left.svg` — 723 bytes
- `public/assets/images/Linkedin.png` — 711 bytes
- `public/assets/icons/Call.svg` — 705 bytes
- `public/assets/images/Clinics 2.png` — 676 bytes
- `public/assets/images/Facebook.png` — 671 bytes
- `public/assets/images/Youtube.png` — 658 bytes
- `public/assets/images/Playgrounds 2.png` — 573 bytes
- `public/assets/icons/Email Grey.svg` — 566 bytes
- `public/assets/images/Tick.svg` — 542 bytes
- `public/assets/icons/Location Mark Small.svg` — 400 bytes
- `public/assets/images/Repeat Grid 196.png` — 398 bytes
- `public/file.svg` — 391 bytes
- `public/window.svg` — 385 bytes
- `public/assets/images/Lines.png` — 202 bytes
- `public/vercel.svg` — 128 bytes
- `public/assets/images/blur.webp` — 98 bytes

## Conventional/generated public files without a literal reference

Not classified as unused: sitemaps, robots.txt and favicons can be consumed externally.

- `public/robots.txt`
- `public/.sitemap-build-5Cdb7k/sitemaps/properties-sitemap.xml`
- `public/sitemaps/country-uae-city-dubai-sitemap.xml`
- `public/sitemaps/country-greece-sitemap.xml`
- `public/sitemaps/country-greece-city-athens-sitemap.xml`
- `public/sitemaps/country-uae-city-ras-al-khaimah-sitemap.xml`
- `public/sitemaps/country-uae-city-sharjah-sitemap.xml`
- `public/sitemaps/country-uae-city-abu-dhabi-sitemap.xml`
- `public/sitemaps/projects-sitemap.xml`
- `public/sitemaps/properties-sitemap.xml`
- `public/sitemaps/country-uae-city-umm-al-quwain-sitemap.xml`

## Identical public files

Identical bytes do not prove redundant URLs; do not delete based on this alone.

- `public/sitemap-ar-greece.html`; `public/ar/greece/sitemap.html`
- `public/sitemap.html`; `public/sitemap-en.html`
- `public/sitemap-greece.html`; `public/greece/sitemap.html`
- `public/sitemap-ar.html`; `public/ar/sitemap.html`
- `public/sitemap-uae.html`; `public/uae/sitemap.html`
- `public/sitemap-ar-uae.html`; `public/ar/uae/sitemap.html`
- `public/assets/images/Mask Group 388.png`; `public/assets/images/Mask Group 387.png`
- `public/assets/images/Mask Group 389.png`; `public/assets/images/Mask Group 390.png`
- `public/assets/images/office1.png`; `public/assets/images/office2.png`; `public/assets/images/office3.png`
- `public/assets/images/Mask Group 399.png`; `public/assets/images/Mask Group 398.png`
- `public/assets/images/lup-2.png`; `public/assets/images/lup-1.png`
- `public/assets/images/Group 43234.png`; `public/assets/images/Group 43233.png`
- `public/assets/images/1329d38d-2c7e-403e-b9b4-2aef303affb6.png`; `public/assets/images/1329d38d-2c7e-403e-b9b4-2aef303affb6 2.png`
- `public/assets/images/Mask Group 264.png`; `public/assets/images/ppi1.png`
- `public/assets/images/82bc01ba-e325-4a4e-b48a-70c197e493ae.png`; `public/assets/images/82bc01ba-e325-4a4e-b48a-70c197e493ae 2.png`
- `public/assets/images/Mask Group 254.png`; `public/assets/images/Mask Group 253.png`
- `public/assets/images/b8ab436d-98d1-417a-a253-7a25ca09aef2.png`; `public/assets/images/b8ab436d-98d1-417a-a253-7a25ca09aef2 2.png`
- `public/assets/images/toggle3.webp`; `public/assets/images/property1.webp`
- `public/assets/images/Group 43211.png`; `public/assets/images/Group 43212.png`
- `public/assets/images/6afa4d92-7e85-483b-92de-2c8a80f0a8a6.png`; `public/assets/images/6afa4d92-7e85-483b-92de-2c8a80f0a8a6 2.png`
- `public/assets/images/AI.png`; `public/assets/icons/AI.png`
- `public/assets/images/Union 513.png`; `public/assets/images/Union 512.png`
- `public/assets/images/Group 28228.png`; `public/assets/images/Group 28229.png`

## Empty folders

- `.qodo/workflows`
- `.qodo/agents`

## Scope and limits

Knip dependency-graph analysis, TypeScript unused-local/parameter diagnostics, literal public-asset reference scan, public-file SHA-256 comparison and empty-folder scan. Generated build/dependency/output directories excluded from asset checks. No production traffic, CMS inventory, browser coverage or runtime tests were run. CSS selector usage and runtime branch reachability are not established by this audit. No deletions recommended solely on raw candidate status.
