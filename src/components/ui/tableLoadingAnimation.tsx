import React from "react";

interface SkeletonProps {
  width: string;
  height: string;
  rounded?: boolean;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width,
  height,
  rounded = false,
}) => (
  <div
    className={`bg-gray-200 animate-pulse ${
      rounded ? "rounded-full" : "rounded"
    }`}
    style={{ width, height }}
  ></div>
);

/**
 * Hook for rendering table cell content with a skeleton loader
 * @param loading - boolean flag to toggle skeletons
 */
export const useTableSkeleton = (loading: boolean) => {
  /**
   * Render cell content or skeleton placeholder
   * @param content - The content to display when not loading
   * @param skeletonWidth - Width of the skeleton placeholder
   * @param skeletonHeight - Height of the skeleton placeholder
   * @param rounded - Whether the skeleton should be fully rounded (e.g. circle/pill)
   */
  const renderCell = (
    content: React.ReactNode,
    skeletonWidth: string,
    skeletonHeight: string,
    rounded = false
  ) => {
    return loading ? (
      <Skeleton
        width={skeletonWidth}
        height={skeletonHeight}
        rounded={rounded}
      />
    ) : (
      content
    );
  };

  return { renderCell };
};
