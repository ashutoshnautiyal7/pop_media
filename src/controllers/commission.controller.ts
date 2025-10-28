import { Request, Response } from 'express';
import prisma from '../db/db.config';

// Get All Commissions
export const getCommissions = async (req: Request, res: Response) => {
  try {
    const { creatorId, status } = req.query;

    const where: any = {};

    if (creatorId) {
      where.creatorId = creatorId as string;
    }

    if (status) {
      where.status = status as 'PENDING' | 'PAID';
    }

    const commissions = await prisma.commission.findMany({
      where,
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Calculate totals
    const totals = {
      totalCommissions: commissions.length,
      totalPending: commissions
        .filter(c => c.status === 'PENDING')
        .reduce((sum, c) => sum + c.amount, 0),
      totalPaid: commissions
        .filter(c => c.status === 'PAID')
        .reduce((sum, c) => sum + c.amount, 0)
    };

    res.json({
      success: true,
      count: commissions.length,
      totals,
      data: commissions
    });

  } catch (error) {
    console.error('Error fetching commissions:', error);
    res.status(500).json({
      error: 'Failed to fetch commissions',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get Commission by ID
export const getCommissionById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const commission = await prisma.commission.findUnique({
      where: { id },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
            platform: true
          }
        }
      }
    });

    if (!commission) {
      return res.status(404).json({ error: 'Commission not found' });
    }

    res.json({
      success: true,
      data: commission
    });

  } catch (error) {
    console.error('Error fetching commission:', error);
    res.status(500).json({
      error: 'Failed to fetch commission',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Mark Commission as Paid
export const markCommissionPaid = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const commission = await prisma.commission.findUnique({
      where: { id }
    });

    if (!commission) {
      return res.status(404).json({ error: 'Commission not found' });
    }

    if (commission.status === 'PAID') {
      return res.status(400).json({
        error: 'Commission is already marked as paid'
      });
    }

    const updated = await prisma.commission.update({
      where: { id },
      data: {
        status: 'PAID',
        paidAt: new Date()
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    res.json({
      success: true,
      message: 'Commission marked as paid',
      data: updated
    });

  } catch (error) {
    console.error('Error updating commission:', error);
    res.status(500).json({
      error: 'Failed to update commission',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get Commission Summary for Creator
export const getCreatorCommissionSummary = async (req: Request, res: Response) => {
  try {
    const { creatorId } = req.params;

    // Check if creator exists
    const creator = await prisma.user.findUnique({
      where: { id: creatorId }
    });

    if (!creator) {
      return res.status(404).json({ error: 'Creator not found' });
    }

    // Get all commissions for this creator
    const commissions = await prisma.commission.findMany({
      where: { creatorId },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Calculate summary
    const summary = {
      totalCommissions: commissions.length,
      totalEarnings: commissions.reduce((sum, c) => sum + c.amount, 0),
      pendingAmount: commissions
        .filter(c => c.status === 'PENDING')
        .reduce((sum, c) => sum + c.amount, 0),
      paidAmount: commissions
        .filter(c => c.status === 'PAID')
        .reduce((sum, c) => sum + c.amount, 0),
      pendingCount: commissions.filter(c => c.status === 'PENDING').length,
      paidCount: commissions.filter(c => c.status === 'PAID').length,
      commissions
    };

    res.json({
      success: true,
      creator: {
        id: creator.id,
        name: creator.name,
        email: creator.email
      },
      summary
    });

  } catch (error) {
    console.error('Error fetching commission summary:', error);
    res.status(500).json({
      error: 'Failed to fetch commission summary',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

