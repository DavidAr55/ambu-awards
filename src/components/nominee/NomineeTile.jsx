import NomineeAvatar from "@/components/nominee/NomineeAvatar";

export default function NomineeTile({ nominee }) {
  return (
    <div className="flex flex-col items-center px-2 py-4 text-center">
      <NomineeAvatar name={nominee.name} photoUrl={nominee.photo_url} size="lg" />
      <p className="mt-5 font-display text-xl leading-tight text-foreground">{nominee.name}</p>
      {nominee.reason && (
        <p className="mt-2 line-clamp-2 max-w-[14rem] font-display text-[15px] italic leading-snug text-muted-foreground">
          {nominee.reason}
        </p>
      )}
    </div>
  );
}
