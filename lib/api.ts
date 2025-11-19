export const API_BASE_URL = 'http://localhost:8080/api';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  role: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  role: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: {
    id: string;
    username: string;
    role: string;
  };
}

export interface ClusterSelectRequest {
  provider: string;
}

export interface ClusterSelectResponse {
  success: boolean;
  message: string;
  clusterId?: string;
}

export interface Node {
  name: string;
  status: string;
  cpu: string;
  memory: string;
  pods: Pod[];
}

export interface Pod {
  name: string;
  namespace: string;
  status: 'Running' | 'Pending' | 'Failed' | 'CrashLoop' | 'Unknown';
  phase: string;
  nodeName: string;
  restartCount: number;
  createdAt: string;
}

export interface NodesResponse {
  success: boolean;
  nodes: Node[];
}

export interface PodLogsResponse {
  podName: string;
  logs: string;
}

export interface GrafanaUrlResponse {
  success: boolean;
  url: string;
}

async function parseJsonResponse(response: Response) {
  try {
    const contentType = response.headers.get('content-type');
    const text = await response.text();

    if (!text || text.trim() === '') {
      return { success: response.ok };
    }

    if (contentType && contentType.includes('application/json')) {
      return JSON.parse(text);
    }
    
    // Return plain text as success message for endpoints that return plain text
    return { success: response.ok, message: text };
  } catch (error) {
    console.log('[v0] Error parsing response:', error);
    throw new Error(`Failed to parse API response`);
  }
}

export async function loginUser(username: string, password: string) {
  try {
    console.log('[v0] Attempting login with username:', username);
    
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    console.log('[v0] Login response status:', response.status);

    if (!response.ok) {
      const text = await response.text();
      console.log('[v0] Login error response:', text);
      return { success: false, message: text || 'Login failed' };
    }

    const data: LoginResponse = await response.json();
    console.log('[v0] Login successful for user:', data.username);
    
    return { 
      success: true, 
      message: 'Login successful', 
      token: data.token,
      username: data.username,
      role: data.role,
      user: { username: data.username, role: data.role }
    };
  } catch (error) {
    console.log('[v0] Login error:', error);
    return { success: false, message: 'Unable to connect to server' };
  }
}

export async function registerUser(username: string, password: string, role: string) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, role }),
    });

    if (!response.ok) {
      const data = await parseJsonResponse(response);
      return { success: false, message: data.message || 'Registration failed' };
    }

    return { success: true, message: 'Registration successful' };
  } catch (error) {
    console.log('[v0] Register error:', error);
    return { success: false, message: 'Unable to connect to server' };
  }
}

export async function selectCluster(token: string, provider: string) {
  try {
    const response = await fetch(`${API_BASE_URL}/cluster/select`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ provider }),
    });

    if (!response.ok) {
      return { success: false, message: `Server error (Status: ${response.status})` };
    }

    // Backend returns plain text like "Switched to KIND"
    const data = await parseJsonResponse(response);
    return { success: true, message: data.message || 'Cluster selected' };
  } catch (error) {
    console.log('[v0] Cluster selection error:', error);
    return { success: false, message: 'Failed to select cluster' };
  }
}

export async function getNodes(token: string) {
  try {
    const response = await fetch(`${API_BASE_URL}/nodes`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` },
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Unauthorized');
      }
      throw new Error(`Failed to fetch nodes (Status: ${response.status})`);
    }

    // API returns array of NodeDTO directly
    const nodes: Node[] = await response.json();
    return { success: true, nodes };
  } catch (error) {
    console.log('[v0] Get nodes error:', error);
    return { success: false, nodes: [] };
  }
}

export async function getPodLogs(token: string, podName: string, namespace: string) {
  try {
    console.log('[v0] Fetching logs for pod:', podName, 'namespace:', namespace);
    
    const response = await fetch(`${API_BASE_URL}/pods/${podName}/logs?namespace=${namespace}`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` },
    });

    console.log('[v0] Logs response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.log('[v0] Logs error response:', errorText);
      return { success: false, logs: `Failed to fetch logs (${response.status})`, podName, status: 'error' };
    }

    const contentType = response.headers.get('content-type');
    let data;
    
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = { podName, logs: text };
    }

    console.log('[v0] Logs retrieved successfully:', data.podName);
    return { success: true, logs: data.logs || '', podName: data.podName || podName, status: 'Running' };
  } catch (error) {
    console.log('[v0] Get pod logs error:', error);
    return { success: false, logs: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`, podName, status: 'error' };
  }
}

export async function getGrafanaUrl(token: string) {
  try {
    const response = await fetch(`${API_BASE_URL}/grafana/url`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` },
    });

    if (!response.ok) {
      return { success: false, url: '' };
    }

    // API returns plain text URL
    const text = await response.text();
    return { success: true, url: text };
  } catch (error) {
    console.log('[v0] Get Grafana URL error:', error);
    return { success: false, url: '' };
  }
}
