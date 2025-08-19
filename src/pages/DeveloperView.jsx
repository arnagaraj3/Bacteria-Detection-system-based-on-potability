import RecordSearchEngine from "../components/RecordSearchEngine";

const DeveloperView = () => {
  return (
    <div className="p-6 bg-gray-100 dark:bg-gray-900 min-h-screen text-gray-900 dark:text-white">
      <h1 className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-6">
        Developer View: All Water Quality Records
      </h1>

      {/* ✅ Reusable filtering & viewing */}
      <RecordSearchEngine readOnly={true} />
    </div>
  );
};

export default DeveloperView;
