import { Request, Response } from 'express';
import prisma from '../db/db.config';
import { generateUniqueShortCode } from '../utils/shortcode';

// Generate Affiliate Link
export const generateLink = async (req: Request, res: Response) => {
  try {
    const { creatorId, campaignId, originalUrl } = req.body;

    // Validation
    if (!creatorId || !campaignId || !originalUrl) {
      return res.status(400).json({
        error: 'Missing required fields: creatorId, campaignId, originalUrl'
      });
    }

    // Check if creator exists and is a creator
    const creator = await prisma.user.findUnique({
      where: { id: creatorId }
    });

    if (!creator) {
      return res.status(404).json({ error: 'Creator not found' });
    }

    if (creator.role !== 'CREATOR') {
      return res.status(403).json({ error: 'Only creators can generate affiliate links' });
    }

    // Check if campaign exists
    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId }
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (!campaign.isActive) {
      return res.status(400).json({ error: 'Campaign is not active' });
    }

    // Check if link already exists for this creator+campaign combination
    const existingLink = await prisma.link.findFirst({
      where: {
        creatorId,
        campaignId
      }
    });

    if (existingLink) {
      return res.status(409).json({
        error: 'Link already exists for this creator and campaign',
        data: existingLink
      });
    }

    // Generate unique short code
    const shortCode = await generateUniqueShortCode(async (code) => {
      const link = await prisma.link.findUnique({ where: { shortCode: code } });
      return !!link;
    });

    // Create the link
    const link = await prisma.link.create({
      data: {
        creatorId,
        campaignId,
        shortCode,
        originalUrl
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
            platform: true
          }
        },
        campaign: {
          select: {
            id: true,
            name: true,
            commissionRate: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Affiliate link generated successfully',
      data: {
        ...link,
        fullUrl: `pop.co/${shortCode}` // Full tracking URL
      }
    });

  } catch (error) {
    console.error('Error generating link:', error);
    res.status(500).json({
      error: 'Failed to generate affiliate link',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get All Links ( or by creatorId or campaignId)
export const getLinks = async (req: Request, res: Response) => {
  try {
    const { creatorId, campaignId } = req.query;

    const where: any = {};

    if (creatorId) {
      where.creatorId = creatorId as string;
    }

    if (campaignId) {
      where.campaignId = campaignId as string;
    }

    const links = await prisma.link.findMany({
      where,
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
            platform: true
          }
        },
        campaign: {
          select: {
            id: true,
            name: true,
            commissionRate: true,
            isActive: true
          }
        },
        _count: {
          select: {
            sales: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json({
      success: true,
      count: links.length,
      data: links.map(link => ({
        ...link,
        fullUrl: `pop.co/${link.shortCode}`
      }))
    });

  } catch (error) {
    console.error('Error fetching links:', error);
    res.status(500).json({
      error: 'Failed to fetch links',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get Link by ID
export const getLinkById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const link = await prisma.link.findUnique({
      where: { id },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
            platform: true,
            followers: true
          }
        },
        campaign: {
          select: {
            id: true,
            name: true,
            description: true,
            commissionRate: true
          }
        },
        sales: {
          take: 10,
          orderBy: {
            createdAt: 'desc'
          }
        },
        _count: {
          select: {
            sales: true
          }
        }
      }
    });

    if (!link) {
      return res.status(404).json({ error: 'Link not found' });
    }

    // Calculate conversion rate
    const conversionRate = link.clickCount > 0 
      ? ((link.saleCount / link.clickCount) * 100).toFixed(2)
      : 0;

    res.json({
      success: true,
      data: {
        ...link,
        fullUrl: `pop.co/${link.shortCode}`,
        conversionRate: `${conversionRate}%`,
        stats: {
          clicks: link.clickCount,
          sales: link.saleCount,
          revenue: link.totalRevenue
        }
      }
    });

  } catch (error) {
    console.error('Error fetching link:', error);
    res.status(500).json({
      error: 'Failed to fetch link',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get Link by Short Code
export const getLinkByShortCode = async (req: Request, res: Response) => {
  try {
    const { code } = req.params;

    const link = await prisma.link.findUnique({
      where: { shortCode: code },
      include: {
        campaign: {
          select: {
            id: true,
            name: true,
            isActive: true
          }
        },
        creator: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    if (!link) {
      return res.status(404).json({ error: 'Link not found' });
    }

    if (!link.campaign.isActive) {
      return res.status(400).json({ error: 'Campaign is not active' });
    }

    res.json({
      success: true,
      data: link
    });

  } catch (error) {
    console.error('Error fetching link:', error);
    res.status(500).json({
      error: 'Failed to fetch link',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

