import { vi, beforeEach, test, expect } from 'vitest';
import { fetchMarketBrief } from './gemini';

const mockGenerate = vi.fn();

vi.mock('@google/genai', () => ({
  GoogleGenerativeAI: vi.fn().mockImplementation(function () {
    return {
      getGenerativeModel: vi.fn().mockReturnValue({
        generateContent: mockGenerate,
      }),
    };
  }),
}));

beforeEach(() => {
  vi.clearAllMocks();
  process.env.GEMINI_API_KEY = 'test-key';
});

test('returns parsed brief data on success', async () => {
  const mockData = {
    stories: [{ emoji: '📈', headline: 'Test headline', detail: 'Test detail' }],
    sectors: [{ name: 'Technology', change: 2.1 }],
  };
  mockGenerate.mockResolvedValueOnce({
    response: { text: () => JSON.stringify(mockData) },
  });

  const result = await fetchMarketBrief();
  expect(result.stories).toHaveLength(1);
  expect(result.stories[0].headline).toBe('Test headline');
  expect(result.sectors[0].name).toBe('Technology');
});

test('throws when API key is missing', async () => {
  delete process.env.GEMINI_API_KEY;
  await expect(fetchMarketBrief()).rejects.toThrow('GEMINI_API_KEY not set');
});

test('extracts JSON from markdown code block', async () => {
  const mockData = {
    stories: [{ emoji: '🏦', headline: 'Fed holds', detail: 'No change' }],
    sectors: [{ name: 'Financials', change: -0.5 }],
  };
  mockGenerate.mockResolvedValueOnce({
    response: { text: () => '```json\n' + JSON.stringify(mockData) + '\n```' },
  });

  const result = await fetchMarketBrief();
  expect(result.stories[0].headline).toBe('Fed holds');
});
