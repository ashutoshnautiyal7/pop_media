import { Request, Response } from 'express';
import prisma from '../db/db.config';

// Create Campaign
export const createCampaign = async (req: Request, res: Response) => {
  try {
    const { brandId, name, description, commissionRate, isActive } = req.body;

    // Validation
    if (!brandId || !name || !commissionRate) {
      return res.status(400).json({
        error: 'Missing required fields: brandId, name, commissionRate'
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: brandId }
    });

    if (!user) {
      return res.status(404).json({ error: 'Brand not found' });
    }

    if (user.role !== 'BRAND') {
      return res.status(403).json({ error: 'Only brands can create campaigns' });
    }

    // Validate commission rate
    if (commissionRate < 0 || commissionRate > 100) {
      return res.status(400).json({ error: 'Commission rate must be between 0 and 100' });
    }

    // Create campaign
    const campaign = await prisma.campaign.create({
      data: {
        brandId,
        name,
        description: description || null,
        commissionRate: parseFloat(commissionRate),
        isActive: isActive !== undefined ? isActive : true
      }
    });

    res.status(201).json({
      success: true,
      message: 'Campaign created successfully',
      data: campaign
    });

  } catch (error) {
    console.error('Error creating campaign:', error);
    res.status(500).json({
      error: 'Failed to create campaign',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get All Campaigns
export const getCampaigns = async (req: Request, res: Response) => {
  try {
    const campaigns = await prisma.campaign.findMany({
      where: {
        isActive: true
      },
      include: {
        brand: {
          select: {
            id: true,
            name: true,
            email: true,
            companyName: true
          }
        },
        _count: {
          select: {
            links: true,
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
      count: campaigns.length,
      data: campaigns
    });

  } catch (error) {
    console.error('Error fetching campaigns:', error);
    res.status(500).json({
      error: 'Failed to fetch campaigns',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get Campaign by ID
export const getCampaignById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const campaign = await prisma.campaign.findUnique({
      where: { id },
      include: {
        brand: {
          select: {
            id: true,
            name: true,
            email: true,
            companyName: true
          }
        },
        links: {
          include: {
            creator: {
              select: {
                id: true,
                name: true,
                platform: true
              }
            },
            _count: {
              select: {
                sales: true
              }
            }
          }
        },
        sales: {
          take: 10,
          orderBy: {
            createdAt: 'desc'
          },
          include: {
            creator: {
              select: {
                id: true,
                name: true
              }
            }
          }
        },
        _count: {
          select: {
            links: true,
            sales: true
          }
        }
      }
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    res.json({
      success: true,
      data: campaign
    });

  } catch (error) {
    console.error('Error fetching campaign:', error);
    res.status(500).json({
      error: 'Failed to fetch campaign',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

