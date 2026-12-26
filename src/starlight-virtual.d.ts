declare module 'virtual:starlight/user-config' {
  const config: {
    title: string;
    pagination: boolean;
    lastUpdated: boolean;
    editLink?: { baseUrl?: string };
    [key: string]: unknown;
  };
  export default config;
}

declare module 'virtual:starlight/components/*' {
  const Component: any;
  export default Component;
}
