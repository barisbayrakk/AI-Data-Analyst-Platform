/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from 'axios';
import { 
  ApiResponse, 
  HealthStatus, 
  DatasetSummary, 
  ProfileData, 
  DataQualityResult,
  PreprocessingRecommendation,
  EDAData,
  AnomalyResult,
  ForecastResult,
  AIInsightsResult,
  ChatMessage,
  ChatResponse,
  TrendResult
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const checkHealth = async (): Promise<HealthStatus> => {
  const response = await api.get<HealthStatus>('/api/health/');
  return response.data;
};

export const checkDatasetsStatus = async (): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/api/datasets/status');
  return response.data;
};

export const uploadDataset = async (file: File): Promise<ApiResponse<DatasetSummary>> => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await api.post<ApiResponse<DatasetSummary>>('/api/datasets/upload', formData);
  return response.data;
};

export const getDatasetProfile = async (
  datasetId: string
): Promise<ApiResponse<{ metadata: DatasetSummary; profile: ProfileData }>> => {
  const response = await api.get<ApiResponse<{ metadata: DatasetSummary; profile: ProfileData }>>(
    `/api/datasets/${datasetId}/profile`
  );
  return response.data;
};

export const listDatasets = async (): Promise<ApiResponse<DatasetSummary[]>> => {
  const response = await api.get<ApiResponse<DatasetSummary[]>>('/api/datasets/');
  return response.data;
};

export const deleteDataset = async (datasetId: string): Promise<ApiResponse<null>> => {
  const response = await api.delete<ApiResponse<null>>(`/api/datasets/${datasetId}`);
  return response.data;
};


export const getDataQuality = async (
  datasetId: string
): Promise<ApiResponse<DataQualityResult>> => {
  const response = await api.get<ApiResponse<DataQualityResult>>(
    `/api/quality/${datasetId}`
  );
  return response.data;
};

export const getPreprocessingRecommendations = async (
  datasetId: string
): Promise<ApiResponse<PreprocessingRecommendation[]>> => {
  const response = await api.get<ApiResponse<PreprocessingRecommendation[]>>(
    `/api/preprocessing/${datasetId}/recommendations`
  );
  return response.data;
};

export const applyPreprocessing = async (
  datasetId: string,
  actions: string[]
): Promise<ApiResponse<any>> => {
  const response = await api.post<ApiResponse<any>>(
    `/api/preprocessing/${datasetId}/apply`,
    { actions }
  );
  return response.data;
};

export const getEDAData = async (
  datasetId: string
): Promise<ApiResponse<EDAData>> => {
  const response = await api.get<ApiResponse<EDAData>>(
    `/api/eda/${datasetId}`
  );
  return response.data;
};

export const getAnomalies = async (
  datasetId: string
): Promise<ApiResponse<AnomalyResult>> => {
  const response = await api.get<ApiResponse<AnomalyResult>>(
    `/api/anomalies/${datasetId}`
  );
  return response.data;
};

export const getForecast = async (
  datasetId: string,
  days: number = 30
): Promise<ApiResponse<ForecastResult>> => {
  const response = await api.get<ApiResponse<ForecastResult>>(
    `/api/forecast/${datasetId}?days=${days}`
  );
  return response.data;
};

export const getModelComparison = async (
  datasetId: string
): Promise<ApiResponse<{ model_comparison: any[]; feature_importance: any[]; best_model: string }>> => {
  const response = await api.get<ApiResponse<{ model_comparison: any[]; feature_importance: any[]; best_model: string }>>(
    `/api/models/${datasetId}`
  );
  return response.data;
};

export const getAIInsights = async (
  datasetId: string,
  modelName: string = 'qwen2.5:3b'
): Promise<ApiResponse<AIInsightsResult>> => {
  const response = await api.get<ApiResponse<AIInsightsResult>>(
    `/api/ai-insights/${datasetId}?model=${modelName}`
  );
  return response.data;
};

// Data Explorer Endpoints
export const getExplorerData = async (
  datasetId: string, 
  page: number = 1, 
  limit: number = 50,
  sortBy: string | null = null,
  sortDir: 'asc' | 'desc' = 'asc'
) => {
  let url = `/api/explorer/${datasetId}?page=${page}&limit=${limit}`;
  if (sortBy) {
    url += `&sort_by=${encodeURIComponent(sortBy)}&sort_dir=${sortDir}`;
  }
  const response = await api.get(url);
  return response.data;
};

export const getExplorerDownloadUrl = (datasetId: string) => {
  return `${API_BASE_URL}/api/explorer/${datasetId}/download`;
};

// Custom Charts API
export const getCustomChartData = async (
  datasetId: string,
  request: { x_axis: string; y_axis: string; chart_type: string; aggregation: string }
): Promise<ApiResponse<any[]>> => {
  const response = await api.post<ApiResponse<any[]>>(
    `/api/charts/${datasetId}`,
    request
  );
  return response.data;
};

// Clustering API
export const getClusteringData = async (
  datasetId: string,
  nClusters?: number
): Promise<ApiResponse<any>> => {
  const url = nClusters 
    ? `/api/clustering/${datasetId}?n_clusters=${nClusters}`
    : `/api/clustering/${datasetId}`;
  const response = await api.get<ApiResponse<any>>(url);
  return response.data;
};

// Chat API
export const chatWithData = async (
  datasetId: string,
  message: string,
  history: ChatMessage[],
  modelName: string = 'qwen2.5:3b'
): Promise<ApiResponse<ChatResponse>> => {
  const response = await api.post<ApiResponse<ChatResponse>>(
    `/api/chat/${datasetId}?model=${modelName}`,
    { message, history }
  );
  return response.data;
};

export const getTrends = async (
  datasetId: string
): Promise<ApiResponse<TrendResult>> => {
  const response = await api.get<ApiResponse<TrendResult>>(
    `/api/trends/${datasetId}`
  );
  return response.data;
};

export default api;
