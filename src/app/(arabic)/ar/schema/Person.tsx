import SchemaScript from "@/components/ar_components/apil-ui/structured-data/SchemaScript";
const AuthorSchema = () => {
  const schemaData = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": "https://www.apilproperties.com/team/adil-raza-khan#person",
    name: "Adil Raza Khan",
    image: "https://www.apilproperties.com/assets/images/author.jpg",
    worksFor: {
      "@id": "https://www.apilproperties.com/#organization",
    },
    sameAs: [
      "https://www.instagram.com/adil.raza.khan1985/",
      "https://www.linkedin.com/in/adil-raza-khan-ail/",
    ],
  };

  return <SchemaScript id="author-schema-ar" schema={schemaData} />;
};

export default AuthorSchema;
