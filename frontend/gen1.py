import os
import json

base_path = r'd:\project\R!\t4\t4_1\frontend\src'

def write_file(filepath, content):
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"Created {filepath}")

# 1. ValidationPage
val_content = """import React, { useState, useEffect } from 'react';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import StatsCard from '../../components/common/StatsCard';
import { validationService } from '../../services/validationService';
import { datasetService } from '../../services/datasetService';
import { useToast } from '../../context/ToastContext';
import { FiCheckCircle, FiAlertCircle, FiXCircle, FiPlay, FiDownload, FiInfo } from 'react-icons/fi';
import { getStatusColor } from '../../utils/helpers';

const ValidationPage = () => {
  const [datasets, setDatasets] = useState([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState('');
  const [report, setReport] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    fetchDatasets();
  }, []);

  const fetchDatasets = async () => {
    try {
      const res = await datasetService.getDatasets();
      setDatasets(res.data || []);
      if (res.data?.length > 0) {
        setSelectedDatasetId(res.data[0].id);
        fetchReport(res.data[0].id);
      }
    } catch (err) {
      addToast('Failed to load datasets', 'error');
    }
  };

  const fetchReport = async (id) => {
    if (!id) return;
    setIsLoading(true);
    setReport(null);
    try {
      const res = await validationService.getReport(id);
      setReport(res.data);
    } catch (err) {
      // Expected if not run yet
    } finally {
      setIsLoading(false);
    }
  };

  const handleRunValidation = async () => {
    if (!selectedDatasetId) return;
    setIsLoading(true);
    try {
      const res = await validationService.runValidation(selectedDatasetId);
      setReport(res.data);
      addToast('Validation completed', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to run validation', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDatasetChange = (e) => {
    const id = e.target.value;
    setSelectedDatasetId(id);
    fetchReport(id);
  };

  const handleDownloadReport = () => {
    if (!report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `validation_report_${report.datasetId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dataset Validation</h1>
          <p className="text-slate-500 mt-1">Run validation rules against your dataset.</p>
        </div>
      </div>

      <Card className="flex items-center space-x-4 p-4">
        <select 
          className="form-select block w-full max-w-md rounded-md border-slate-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
          value={selectedDatasetId}
          onChange={handleDatasetChange}
        >
          <option value="">Select a dataset</option>
          {datasets.map(d => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
        <Button onClick={handleRunValidation} disabled={!selectedDatasetId || isLoading} icon={FiPlay}>
          Run Validation
        </Button>
      </Card>

      {isLoading ? (
        <Card className="p-12 flex justify-center"><LoadingSpinner size="lg" text="Processing Validation..." /></Card>
      ) : report ? (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Validation Report</h2>
            <div className="flex items-center space-x-4">
              <Badge size="lg" variant={getStatusColor(report.status)} className="text-lg px-4 py-1">
                {report.status.toUpperCase()}
              </Badge>
              <Button variant="outline" onClick={handleDownloadReport} icon={FiDownload}>Download JSON</Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard title="Total Rules" value={report.summary?.totalRules || 0} icon={FiInfo} accentColor="neutral" />
            <StatsCard title="Passed" value={report.summary?.passed || 0} icon={FiCheckCircle} accentColor="success" />
            <StatsCard title="Warnings" value={report.summary?.warnings || 0} icon={FiAlertCircle} accentColor="warning" />
            <StatsCard title="Failed" value={report.summary?.failed || 0} icon={FiXCircle} accentColor="danger" />
          </div>

          <Card title="Validation Rules Execution" padding="p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Rule Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Message</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Recommendation</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Time (ms)</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {report.rules?.map((rule, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{rule.ruleName}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={getStatusColor(rule.status)}>{rule.status}</Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">{rule.message}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{rule.recommendation || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{rule.executionTimeMs} ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t border-slate-200 bg-slate-50 text-sm text-slate-500">
              Total Execution Time: {report.summary?.totalExecutionTimeMs} ms
            </div>
          </Card>
        </div>
      ) : (
        <EmptyState title="No Validation Report" description="Run validation to analyze this dataset." icon={FiCheckCircle} />
      )}
    </div>
  );
};

export default ValidationPage;
"""

write_file(os.path.join(base_path, r'pages\dataEngineering\ValidationPage.jsx'), val_content)
