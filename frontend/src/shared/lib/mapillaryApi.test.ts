import { describe, expect, it, vi, afterEach } from 'vitest';

import { fetchNearestMapillaryImage } from './mapillaryApi';



const mockGet = vi.fn();



vi.mock('@/shared/api/client', () => ({

  default: {

    get: (...args: unknown[]) => mockGet(...args),

  },

}));



vi.mock('./mapillaryConfig', () => ({

  MAPILLARY_SEARCH_RADIUS_M: 50,

}));



describe('fetchNearestMapillaryImage', () => {

  afterEach(() => {

    vi.clearAllMocks();

  });



  it('returns null when no images found', async () => {

    mockGet.mockResolvedValue({

      data: { success: true, data: null },

    });



    const result = await fetchNearestMapillaryImage(106.7, 10.25);

    expect(result).toBeNull();

    expect(mockGet).toHaveBeenCalledWith('/mapillary/nearest', {

      params: { lat: 10.25, lng: 106.7, radius: 50 },

    });

  });



  it('returns nearest image metadata from backend proxy', async () => {

    mockGet.mockResolvedValue({

      data: {

        success: true,

        data: {

          imageId: '999',

          capturedAt: '2023-11-14T22:13:20.000Z',

          creatorUsername: 'mapper_vl',

          imageLat: 10.777,

          imageLng: 106.701,

          distanceM: 42,

        },

      },

    });



    const result = await fetchNearestMapillaryImage(106.7, 10.25);

    expect(result?.imageId).toBe('999');

    expect(result?.creatorUsername).toBe('mapper_vl');

    expect(result?.distanceM).toBe(42);

  });

});

