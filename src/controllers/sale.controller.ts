import { Request, Response } from 'express';
import prisma from '../db/db.config';

// Record Sale (Webhook from brand)
export const recordSale = async (req: Request, res: Response) => {
  try {
    const { linkId, orderId, orderTotal, orderDate } = req.body;

    // Validation
    if (!linkId || !orderId || !orderTotal) {
      return res.status(400).json({
        error: 'Missing required fields: linkId, orderId, orderTotal'
      });
    }

    // Check if link exists
    const link = await prisma.link.findUnique({
      where: { id: linkId },
      include: {
        campaign: true,
        creator: true
      }
    });

    if (!link) {
      return res.status(404).json({ error: 'Link not found' });
    }

    // Check if sale already exists (prevent duplicates)
    const existingSale = await prisma.sale.findUnique({
      where: { orderId }
    });

    if (existingSale) {
      return res.status(409).json({
        error: 'Sale already recorded',
        data: existingSale
      });
    }

    // Calculate commission based on campaign rate
    const commissionAmount = (orderTotal * link.campaign.commissionRate) / 100;

    // Create sale record
    const sale = await prisma.sale.create({
      data: {
        creatorId: link.creatorId,
        linkId,
        campaignId: link.campaignId,
        orderId,
        orderTotal,
        orderDate: orderDate ? new Date(orderDate) : new Date(),
        commissionAmount
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        link: {
          select: {
            id: true,
            shortCode: true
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

    // Update link stats
    await prisma.link.update({
      where: { id: linkId },
      data: {
        saleCount: { increment: 1 },
        totalRevenue: { increment: orderTotal }
      }
    });

    // Create commission record
    const commission = await prisma.commission.create({
      data: {
        creatorId: link.creatorId,
        amount: commissionAmount
      }
    });

    // Update user's total earnings
    await prisma.user.update({
      where: { id: link.creatorId },
      data: {
        // Note: We'll add earnings field if needed
      }
    });

    res.status(201).json({
      success: true,
      message: 'Sale recorded successfully',
      data: {
        sale,
        commission,
        message: `Commission of $${commissionAmount} created for creator`
      }
    });

  } catch (error) {
    console.error('Error recording sale:', error);
    res.status(500).json({
      error: 'Failed to record sale',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get All Sales
export const getSales = async (req: Request, res: Response) => {
  try {
    const { creatorId, campaignId, linkId } = req.query;

    const where: any = {};

    if (creatorId) {
      where.creatorId = creatorId as string;
    }

    if (campaignId) {
      where.campaignId = campaignId as string;
    }

    if (linkId) {
      where.linkId = linkId as string;
    }

    const sales = await prisma.sale.findMany({
      where,
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        link: {
          select: {
            id: true,
            shortCode: true
          }
        },
        campaign: {
          select: {
            id: true,
            name: true,
            commissionRate: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Calculate totals
    const totals = {
      totalSales: sales.length,
      totalRevenue: sales.reduce((sum, sale) => sum + sale.orderTotal, 0),
      totalCommissions: sales.reduce((sum, sale) => sum + sale.commissionAmount, 0)
    };

    res.json({
      success: true,
      count: sales.length,
      totals,
      data: sales
    });

  } catch (error) {
    console.error('Error fetching sales:', error);
    res.status(500).json({
      error: 'Failed to fetch sales',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get Sale by ID
export const getSaleById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const sale = await prisma.sale.findUnique({
      where: { id },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
            platform: true
          }
        },
        link: {
          select: {
            id: true,
            shortCode: true,
            originalUrl: true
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

    if (!sale) {
      return res.status(404).json({ error: 'Sale not found' });
    }

    res.json({
      success: true,
      data: sale
    });

  } catch (error) {
    console.error('Error fetching sale:', error);
    res.status(500).json({
      error: 'Failed to fetch sale',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get Sales by Order ID
export const getSaleByOrderId = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.params;

    const sale = await prisma.sale.findUnique({
      where: { orderId },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        link: {
          select: {
            id: true,
            shortCode: true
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

    if (!sale) {
      return res.status(404).json({ error: 'Sale not found' });
    }

    res.json({
      success: true,
      data: sale
    });

  } catch (error) {
    console.error('Error fetching sale:', error);
    res.status(500).json({
      error: 'Failed to fetch sale',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

