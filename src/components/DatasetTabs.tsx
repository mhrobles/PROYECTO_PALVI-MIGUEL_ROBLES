type DatasetTabsProps = {
  datasetKeys: string[];
  selectedDataset: string;
  onSelectDataset: (datasetKey: string) => void;
};

function DatasetTabs({ datasetKeys, selectedDataset, onSelectDataset }: DatasetTabsProps) {
  return (
    <div className="dataset-switcher" role="tablist" aria-label="Datasets">
      {datasetKeys.map((datasetKey) => (
        <button
          key={datasetKey}
          type="button"
          className={datasetKey === selectedDataset ? 'dataset-button active' : 'dataset-button'}
          onClick={() => onSelectDataset(datasetKey)}
          aria-selected={datasetKey === selectedDataset}
          role="tab"
        >
          Dataset {datasetKey}
        </button>
      ))}
    </div>
  );
}

export default DatasetTabs;