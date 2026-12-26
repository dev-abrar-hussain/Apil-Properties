interface PropertyDescriptionProps {
  description: string | null;
}

export default function PropertyDescription({
  description,
}: PropertyDescriptionProps) {
  return (
    <div className="py-10">
      <h2 className="text-[22px] leading-[28px] font-black text-black pb-3">
        الوصف
      </h2>
      <div
        className="rich-editor-content text-base"
        dangerouslySetInnerHTML={{ __html: description || "" }}
      />
    </div>
  );
}
