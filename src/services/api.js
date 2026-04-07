export const fetchApi = async (endpoint, options = {}) => {
  const url = `/api${endpoint}`;
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
    // Allows sending and receiving cookies cross-origin when relevant, useful in proxy local state or if deployed together
    // Vite proxy handles standard cookies automatically, but it's good practice for fetch api
  };

  const finalOptions = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, finalOptions);
    const data = await response.json();
    
    if (!response.ok) {
      throw { status: response.status, data };
    }
    
    return data;
  } catch (error) {
    if (error.status) throw error;
    throw { status: 500, data: { error: 'Error de conexión con el servidor' } };
  }
};
