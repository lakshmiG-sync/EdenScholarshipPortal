import api from './api';

export const scholarshipService = {
  // Fetch scholarship listings with optional filters
  async getScholarships(filters = {}) {
    try {
      const response = await api.get('/scholarships', { params: filters });
      return response.data;
    } catch (error) {
      // Mock data for Phase 1 Frontend Preview
      return [
        {
          id: 1,
          title: 'National Higher Education Assistance Grant 2026',
          organization: 'AICTE & Ministry of Education',
          category: 'Engineering & Technology',
          educationLevel: 'Undergraduate',
          amount: '₹75,000 / Year',
          deadline: '30 Aug 2026',
          eligibility: 'Income < ₹6.0 LPA, Min 80% in 12th',
          location: 'All India'
        },
        {
          id: 2,
          title: 'Post-Matric Merit Scholarship for STEM Women',
          organization: 'University Grants Commission (UGC)',
          category: 'Science & Mathematics',
          educationLevel: 'Postgraduate',
          amount: '₹1,00,000 / Year',
          deadline: '15 Sep 2026',
          eligibility: 'Female Candidates pursuing M.Sc / M.Tech',
          location: 'All India'
        },
        {
          id: 3,
          title: 'State Talent Search & Fellowship Program',
          organization: 'State Education Boards',
          category: 'Arts & Commerce',
          educationLevel: 'School (Class 10-12)',
          amount: '₹40,000 / Year',
          deadline: '20 Oct 2026',
          eligibility: 'State Resident, Top 5% Rank in Board',
          location: 'State Specific'
        }
      ];
    }
  },

  // Fetch trusted board network info
  async getTrustedBoards() {
    try {
      const response = await api.get('/trusted-boards');
      return response.data;
    } catch (error) {
      return [
        {
          id: 'aicte',
          name: 'All India Council for Technical Education (AICTE)',
          description: 'AICTE promotes quality technical education and offers various scholarship schemes for meritorious students.',
          status: 'Government Verified'
        },
        {
          id: 'ugc',
          name: 'University Grants Commission (UGC)',
          description: 'UGC supports higher education and provides fellowships and scholarships for students across India.',
          status: 'Government Verified'
        },
        {
          id: 'ncert',
          name: 'National Council of Educational Research and Training (NCERT)',
          description: 'NCERT works to improve the quality of school education and offers scholarships for various levels.',
          status: 'Government Verified'
        },
        {
          id: 'state-boards',
          name: 'State Education Boards',
          description: 'We partner with state education boards to help students discover state-specific scholarships and benefits.',
          status: 'Government Verified'
        }
      ];
    }
  },

  // Fetch FAQ questions and answers
  async getFAQs(category = 'All') {
    try {
      const response = await api.get('/faqs', { params: { category } });
      return response.data;
    } catch (error) {
      const faqs = [
        {
          id: 1,
          category: 'General',
          question: 'What is EDEN?',
          answer: 'EDEN is an AI-driven, fraud-proof scholarship platform that connects verified students with national, state, and private scholarship opportunities with real-time tracking.'
        },
        {
          id: 2,
          category: 'General',
          question: 'Is EDEN free to use?',
          answer: 'Yes! EDEN is 100% free for students searching, applying for, and tracking scholarships.'
        },
        {
          id: 3,
          category: 'Applications',
          question: 'How do I apply for a scholarship?',
          answer: 'Create your verified account, fill out your student profile, upload required credentials, and discover matched scholarships to apply directly with one click.'
        },
        {
          id: 4,
          category: 'Applications',
          question: 'Can I apply for multiple scholarships?',
          answer: 'Yes, you can apply for multiple eligible scholarship opportunities unless specified otherwise by the funding board.'
        },
        {
          id: 5,
          category: 'Scholarships',
          question: 'How is my profile score calculated?',
          answer: 'Your profile score is dynamically calculated based on academic background completeness, verified income certificates, and matched eligibility criteria.'
        },
        {
          id: 6,
          category: 'Documents',
          question: 'How long does the verification process take?',
          answer: 'Our automated AI system verifies standard documents in real-time. Manual review for flagged documents usually takes 1–2 business days.'
        },
        {
          id: 7,
          category: 'Documents',
          question: 'What documents are required?',
          answer: 'Standard requirements include Aadhar ID, 10th & 12th Marksheets, Income Certificate, Community Certificate (if applicable), and Bank Account Details.'
        },
        {
          id: 8,
          category: 'Account',
          question: 'Can I edit my application after submission?',
          answer: 'You can edit pending drafts anytime. Once submitted, applications are locked for processing unless a reviewer requests corrections.'
        }
      ];

      if (category === 'All') return faqs;
      return faqs.filter(f => f.category.toLowerCase() === category.toLowerCase());
    }
  }
};

export default scholarshipService;
