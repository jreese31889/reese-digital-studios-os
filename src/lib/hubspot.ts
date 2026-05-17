export interface HubSpotFormPayload {
  fields: {
    name: string;
    value: string;
  }[];
  context?: {
    hutk?: string; // HubSpot User Token (cookie)
    pageUri?: string;
    pageName?: string;
  };
}

export const submitToHubSpot = async (portalId: string, formId: string, data: Record<string, string>) => {
  const url = `https://api.hsforms.com/submissions/v3/integration/submit/${portalId}/${formId}`;
  
  const fields = Object.keys(data).map(key => ({
    name: key,
    value: data[key]
  }));

  const payload: HubSpotFormPayload = {
    fields,
    context: {
      pageUri: window.location.href,
      pageName: document.title
    }
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.errors?.[0]?.message || 'Failed to submit form');
    }

    return await response.json();
  } catch (error) {
    console.error('HubSpot Submission Error:', error);
    throw error;
  }
};
