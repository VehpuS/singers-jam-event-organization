import { PageStack } from "@/components/app-shell";
import { SkeletonList } from "@/components/ui/states";

export default function Loading() {
  return (
    <PageStack>
      <div className="appear-late flex flex-col gap-2.5 pt-2" aria-hidden>
        <div className="skel h-7 w-1/2" />
        <div className="skel h-3 w-1/3" />
      </div>
      <SkeletonList label="Loading" />
    </PageStack>
  );
}
