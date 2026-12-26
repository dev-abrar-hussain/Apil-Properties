const HomePageSkeleton = () => {
  return (
    <div className="w-full">
      {/* Hero skeleton with gradient overlay */}
      <div className="relative w-full h-[400px] md:h-[600px] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a3a5c] via-[#2a4a6c] to-[#113564]" />
        <div
          className="absolute bottom-0 left-0 w-full z-10"
          style={{
            background:
              "linear-gradient(to top, rgba(0, 0, 0, 0.75), rgba(0, 0, 0, 0))",
            height: "90%",
          }}
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 z-20">
          <div className="h-8 md:h-12 w-3/4 max-w-lg bg-white/20 rounded-lg mb-4 animate-pulse" />
          <div className="h-5 md:h-6 w-1/2 max-w-sm bg-white/15 rounded-lg animate-pulse" />
        </div>
      </div>

      {/* Search tab skeleton */}
      <div className="w-full px-4 mt-[-100px] md:mt-[-206px] relative z-[100]">
        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-4 md:p-6">
          <div className="flex gap-2 md:gap-4 mb-4">
            <div className="h-10 w-16 md:w-24 bg-primary/20 rounded-full animate-pulse" />
            <div className="h-10 w-16 md:w-24 bg-gray-100 rounded-full animate-pulse" />
            <div className="h-10 w-16 md:w-24 bg-gray-100 rounded-full animate-pulse" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="h-12 bg-gray-100 rounded-lg animate-pulse" />
            <div className="h-12 bg-gray-100 rounded-lg animate-pulse" />
            <div className="h-12 bg-gray-100 rounded-lg animate-pulse" />
            <div className="h-12 bg-primary/30 rounded-lg animate-pulse" />
          </div>
        </div>
      </div>

      {/* Latest Projects skeleton */}
      <div className="bg-gradient-to-t from-[#F2FBFF] to-[#FDFEFF] pb-20">
        <div className="custom-container px-4">
          <div className="mt-[40px] md:mt-[100px]">
            <div className="h-10 w-64 bg-gray-200 rounded-lg animate-pulse md:mx-0 mx-auto" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-lg shadow-md overflow-hidden"
              >
                <div className="h-48 bg-gray-200 animate-pulse" />
                <div className="p-4">
                  <div className="h-6 w-32 bg-gray-200 rounded animate-pulse mb-3" />
                  <div className="h-5 w-full bg-gray-100 rounded animate-pulse mb-2" />
                  <div className="h-4 w-3/4 bg-gray-100 rounded animate-pulse mb-4" />
                  <div className="flex gap-4">
                    <div className="h-8 w-16 bg-gray-100 rounded animate-pulse" />
                    <div className="h-8 w-16 bg-gray-100 rounded animate-pulse" />
                    <div className="h-8 w-16 bg-gray-100 rounded animate-pulse" />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-center mt-8">
            <div className="h-12 w-48 bg-primary/20 rounded-lg animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePageSkeleton;
