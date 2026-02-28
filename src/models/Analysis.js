import mongoose from 'mongoose';

const analysisSchema = new mongoose.Schema({
  productId: {
    type: String,
    required: true,
    index: true
  },
  analysisDate: {
    type: Date,
    default: Date.now
  },
  riskLevel: {
    type: String,
    enum: ['低', '中', '高'],
    required: true
  },
  marketPosition: {
    priceLevel: {
      type: String,
      enum: ['低价位', '中价位', '高价位'],
      required: true
    },
    targetAudience: [{
      type: String
    }],
    competitionLevel: {
      type: String,
      enum: ['低', '中', '高'],
      required: true
    }
  },
  seasonalAnalysis: {
    currentSeason: {
      type: String,
      required: true
    },
    isPeakSeason: {
      type: Boolean,
      required: true
    },
    seasonalTrend: {
      type: String,
      required: true
    }
  },
  financialAnalysis: {
    minInvestment: {
      type: Number,
      required: true
    },
    expectedROI: {
      type: Number,
      required: true
    },
    breakEvenTime: {
      type: String,
      required: true
    }
  },
  recommendations: {
    shortTerm: [{
      type: String
    }],
    longTerm: [{
      type: String
    }],
    riskControl: [{
      type: String
    }]
  },
  exportData: {
    pdfUrl: String,
    lastExportDate: Date
  }
});

// 创建索引
analysisSchema.index({ productId: 1, analysisDate: -1 });

const Analysis = mongoose.model('Analysis', analysisSchema);

export default Analysis; 
