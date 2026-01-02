import React, { useState } from 'react';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (feedback: string) => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  onClose,
  onSubmit
}) => {
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!feedback.trim()) return;

    setIsSubmitting(true);
    try {
      await onSubmit(feedback);
      setSubmitted(true);
      setTimeout(() => {
        setFeedback('');
        setSubmitted(false);
        onClose();
      }, 1500);
    } catch {
      // Handle error
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-[#161B22] rounded-xl max-w-md w-full p-5 border border-[#30363D] animate-in fade-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        {submitted ? (
          <div className="text-center py-6">
            <div className="w-14 h-14 rounded-full bg-[#3FB950]/20 flex items-center justify-center mx-auto mb-3">
              <svg className="w-7 h-7 text-[#3FB950]" viewBox="0 0 24 24" fill="none">
                <path d="M5 13L9 17L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h3 className="text-[#F0F6FC] text-base font-medium mb-1">Thank you!</h3>
            <p className="text-[#8B949E] text-sm">Your feedback has been submitted.</p>
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#58A6FF] to-[#7C3AED] flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" viewBox="0 0 20 20" fill="none">
                    <path d="M3 3H17V13H7L3 17V3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                    <path d="M7 7H13M7 10H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </div>
                <h2 className="text-[#F0F6FC] text-base font-medium">Share Feedback</h2>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-[#30363D] transition-colors text-[#8B949E] hover:text-[#F0F6FC]"
              >
                <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                  <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <p className="text-[#8B949E] text-xs mb-3">
              Help us improve Raman AI. Share your thoughts, suggestions, or report issues.
            </p>

            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Write your feedback here..."
              className="w-full h-28 bg-[#0D1117] text-[#F0F6FC] text-sm rounded-lg p-3 border border-[#30363D] focus:border-[#58A6FF] focus:outline-none resize-none transition-colors placeholder-[#8B949E]"
              autoFocus
            />

            <div className="flex gap-2 mt-3">
              <button
                onClick={onClose}
                className="flex-1 py-2 rounded-lg bg-[#21262D] text-[#F0F6FC] text-sm font-medium hover:bg-[#30363D] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={!feedback.trim() || isSubmitting}
                className="flex-1 py-2 rounded-lg bg-gradient-to-r from-[#58A6FF] to-[#7C3AED] text-white text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Sending...' : 'Submit'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default FeedbackModal;
