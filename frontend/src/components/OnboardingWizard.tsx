import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle, 
  Calculator, 
  TrendingUp, 
  Shield, 
  Zap, 
  Target,
  IndianRupee,
  PiggyBank,
  Lightbulb
} from 'lucide-react';
import { ModeSelector, CalculationMode } from './ModeSelector';

interface OnboardingData {
  income: string;
  hasInvestments: boolean;
  taxGoal: 'save-maximum' | 'simplify-process' | 'compare-options';
  calculationMode: CalculationMode;
}

interface OnboardingWizardProps {
  isOpen: boolean;
  onComplete: (data: OnboardingData) => void;
  onSkip: () => void;
}

export function OnboardingWizard({ isOpen, onComplete, onSkip }: OnboardingWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [onboardingData, setOnboardingData] = useState<OnboardingData>({
    income: '',
    hasInvestments: false,
    taxGoal: 'compare-options',
    calculationMode: 'quick-comparison'
  });

  // Lock background scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const steps = [
    {
      id: 'welcome',
      title: 'Welcome to Taxync!',
      subtitle: 'Your Personal Tax Planning Assistant',
      icon: Lightbulb,
      color: 'from-[#1E4D3B] to-[#D97706]'
    },
    {
      id: 'income',
      title: 'What\'s your annual income?',
      subtitle: 'This helps us personalize your tax recommendations',
      icon: IndianRupee,
      color: 'from-[#1E4D3B] to-[#D97706]'
    },
    {
      id: 'investments',
      title: 'Do you have tax-saving investments?',
      subtitle: 'Like PPF, ELSS, insurance, home loan, etc.',
      icon: PiggyBank,
      color: 'from-[#1E4D3B] to-[#D97706]'
    },
    {
      id: 'goal',
      title: 'What\'s your main tax goal?',
      subtitle: 'We\'ll customize the experience based on your priority',
      icon: Target,
      color: 'from-[#1E4D3B] to-[#D97706]'
    },
    {
      id: 'mode',
      title: 'Choose your calculation mode',
      subtitle: 'Select how you want to approach tax planning',
      icon: Calculator,
      color: 'from-[#1E4D3B] to-[#D97706]'
    },
    {
      id: 'complete',
      title: 'You\'re all set!',
      subtitle: 'Let\'s start optimizing your taxes',
      icon: CheckCircle,
      color: 'from-[#1E4D3B] to-[#D97706]'
    }
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete(onboardingData);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    onSkip();
  };

  const getRecommendedMode = (): CalculationMode => {
    const income = Number(onboardingData.income);
    
    if (income > 1500000 && onboardingData.hasInvestments) {
      return 'old-regime-optimizer';
    } else if (income < 500000 || onboardingData.taxGoal === 'simplify-process') {
      return 'new-regime-direct';
    }
    return 'quick-comparison';
  };

  const renderStepContent = () => {
    const step = steps[currentStep];
    const Icon = step.icon;

    switch (step.id) {
      case 'welcome':
        return (
          <div className="text-center space-y-6">
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className={`w-24 h-24 mx-auto bg-gradient-to-r ${step.color} rounded-full flex items-center justify-center shadow-lg`}
            >
              <Icon className="h-12 w-12 text-white" />
            </motion.div>
            
            <div className="space-y-4">
              <h2 className="font-serif text-3xl font-bold text-stone-900 dark:text-white">
                {step.title}
              </h2>
              <p className="text-lg text-stone-600 dark:text-stone-400">
                {step.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-700"
              >
                <Calculator className="h-8 w-8 text-emerald-600 dark:text-emerald-400 mb-2" />
                <h3 className="font-semibold text-emerald-900 dark:text-emerald-100">Smart Calculations</h3>
                <p className="text-sm text-emerald-700 dark:text-emerald-300">FY 2025-26 compliant tax engine</p>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-700"
              >
                <TrendingUp className="h-8 w-8 text-green-600 dark:text-green-400 mb-2" />
                <h3 className="font-semibold text-green-900 dark:text-green-100">Wealth Creation</h3>
                <p className="text-sm text-green-700 dark:text-green-300">ELSS/NPS investment suggestions</p>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-700"
              >
                <Shield className="h-8 w-8 text-amber-600 dark:text-amber-400 mb-2" />
                <h3 className="font-semibold text-amber-900 dark:text-amber-100">25+ Deductions</h3>
                <p className="text-sm text-amber-700 dark:text-amber-300">Comprehensive tax saving options</p>
              </motion.div>
            </div>
          </div>
        );

      case 'income':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className={`w-16 h-16 mx-auto bg-gradient-to-r ${step.color} rounded-full flex items-center justify-center shadow-lg mb-4`}
              >
                <Icon className="h-8 w-8 text-white" />
              </motion.div>
              <h2 className="font-serif text-2xl font-bold text-stone-900 dark:text-white mb-2">
                {step.title}
              </h2>
              <p className="text-stone-600 dark:text-stone-400">
                {step.subtitle}
              </p>
            </div>

            <div className="space-y-4">
              <div className="relative">
                <IndianRupee className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-stone-400" />
                <input
                  type="number"
                  value={onboardingData.income}
                  onChange={(e) => setOnboardingData({ ...onboardingData, income: e.target.value })}
                  placeholder="Enter your annual income"
                  className="w-full pl-12 pr-4 py-4 text-lg border-2 border-stone-200 dark:border-stone-700 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-stone-800 dark:text-white transition-all duration-200"
                />
              </div>
              
              <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                {['500000', '1000000', '2000000'].map((amount) => (
                  <button
                    key={amount}
                    onClick={() => setOnboardingData({ ...onboardingData, income: amount })}
                    className="px-4 py-2 bg-stone-100 dark:bg-stone-700 hover:bg-emerald-100 dark:hover:bg-emerald-900 rounded-lg text-sm font-medium transition-colors duration-200"
                  >
                    ₹{Number(amount).toLocaleString()}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      case 'investments':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className={`w-16 h-16 mx-auto bg-gradient-to-r ${step.color} rounded-full flex items-center justify-center shadow-lg mb-4`}
              >
                <Icon className="h-8 w-8 text-white" />
              </motion.div>
              <h2 className="font-serif text-2xl font-bold text-stone-900 dark:text-white mb-2">
                {step.title}
              </h2>
              <p className="text-stone-600 dark:text-stone-400">
                {step.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setOnboardingData({ ...onboardingData, hasInvestments: true })}
                className={`p-4 sm:p-6 rounded-xl border-2 transition-all duration-200 ${
                  onboardingData.hasInvestments
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                    : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 hover:border-emerald-300'
                }`}
              >
                <PiggyBank className="h-12 w-12 text-emerald-600 dark:text-emerald-400 mb-3 mx-auto" />
                <h3 className="font-semibold text-stone-900 dark:text-white mb-1">Yes, I have investments</h3>
                <p className="text-sm text-stone-600 dark:text-stone-400">PPF, ELSS, Insurance, Home Loan, etc.</p>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setOnboardingData({ ...onboardingData, hasInvestments: false })}
                className={`p-4 sm:p-6 rounded-xl border-2 transition-all duration-200 ${
                  !onboardingData.hasInvestments
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                    : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 hover:border-emerald-300'
                }`}
              >
                <Calculator className="h-12 w-12 text-emerald-600 dark:text-emerald-400 mb-3 mx-auto" />
                <h3 className="font-semibold text-stone-900 dark:text-white mb-1">No, just starting out</h3>
                <p className="text-sm text-stone-600 dark:text-stone-400">I want to explore tax-saving options</p>
              </motion.button>
            </div>
          </div>
        );

      case 'goal':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className={`w-16 h-16 mx-auto bg-gradient-to-r ${step.color} rounded-full flex items-center justify-center shadow-lg mb-4`}
              >
                <Icon className="h-8 w-8 text-white" />
              </motion.div>
              <h2 className="font-serif text-2xl font-bold text-stone-900 dark:text-white mb-2">
                {step.title}
              </h2>
              <p className="text-stone-600 dark:text-stone-400">
                {step.subtitle}
              </p>
            </div>

            <div className="space-y-3">
              {[
                { value: 'save-maximum', title: 'Save Maximum Tax', desc: 'I want to explore all possible deductions', icon: Shield },
                { value: 'simplify-process', title: 'Simplify Process', desc: 'I prefer quick and straightforward calculations', icon: Zap },
                { value: 'compare-options', title: 'Compare Options', desc: 'Show me both regimes and help me decide', icon: TrendingUp }
              ].map((option) => {
                const OptionIcon = option.icon;
                return (
                  <motion.button
                    key={option.value}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => setOnboardingData({ ...onboardingData, taxGoal: option.value as OnboardingData['taxGoal'] })}
                    className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                      onboardingData.taxGoal === option.value
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                        : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex items-center space-x-4">
                      <OptionIcon className="h-8 w-8 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                      <div>
                        <h3 className="font-semibold text-stone-900 dark:text-white">{option.title}</h3>
                        <p className="text-sm text-stone-600 dark:text-stone-400">{option.desc}</p>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        );

      case 'mode': {
        const recommendedMode = getRecommendedMode();
        return (
          <div className="space-y-4">
            <div className="text-center">
              <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className={`w-12 h-12 mx-auto bg-gradient-to-r ${step.color} rounded-2xl flex items-center justify-center shadow-md mb-2`}
              >
                <Icon className="h-6 w-6 text-white" />
              </motion.div>
              <h2 className="text-xl font-bold text-stone-900 dark:text-white mb-1">
                {step.title}
              </h2>
              <p className="text-xs text-stone-600 dark:text-stone-400">
                {step.subtitle}
              </p>
            </div>

            <div className="bg-[#1E4D3B]/10 border border-[#1E4D3B]/30 rounded-xl p-2.5 flex items-center justify-center gap-2">
              <Zap className="h-4 w-4 text-[#173D2E] dark:text-[#7FC8A4]" />
              <span className="text-xs font-medium text-stone-700 dark:text-stone-300">
                Based on your profile, we recommend:
              </span>
              <span className="text-xs font-black text-[#173D2E] dark:text-[#7FC8A4] capitalize">
                {recommendedMode.replace('-', ' ')}
              </span>
            </div>

            <ModeSelector
              selectedMode={onboardingData.calculationMode}
              onModeChange={(mode) => setOnboardingData({ ...onboardingData, calculationMode: mode })}
              income={Number(onboardingData.income)}
              showTitle={false}
            />
          </div>
        );
      }

      case 'complete':
        return (
          <div className="text-center space-y-4">
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className={`w-16 h-16 mx-auto bg-gradient-to-r ${step.color} rounded-2xl flex items-center justify-center shadow-lg`}
            >
              <Icon className="h-8 w-8 text-white" />
            </motion.div>
            
            <div className="space-y-1">
              <h2 className="font-serif text-2xl font-bold text-stone-900 dark:text-white">
                {step.title}
              </h2>
              <p className="text-sm text-stone-600 dark:text-stone-400">
                {step.subtitle}
              </p>
            </div>

            <div className="bg-gradient-to-r from-emerald-50 to-emerald-50 dark:from-emerald-900/20 dark:to-emerald-900/20 rounded-xl p-4 sm:p-5 border border-emerald-200 dark:border-emerald-700">
              <h3 className="font-bold text-xs uppercase tracking-wider text-emerald-900 dark:text-emerald-100 mb-3">Your Profile Summary</h3>
              <div className="space-y-2 text-left text-xs">
                <div className="flex justify-between py-1 border-b border-emerald-100 dark:border-emerald-800/40">
                  <span className="text-stone-600 dark:text-stone-400">Gross Income:</span>
                  <span className="font-mono font-bold text-stone-900 dark:text-white">
                    ₹{Number(onboardingData.income).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-emerald-100 dark:border-emerald-800/40">
                  <span className="text-stone-600 dark:text-stone-400">Has Deductions:</span>
                  <span className="font-medium text-stone-900 dark:text-white">
                    {onboardingData.hasInvestments ? 'Yes (80C / Health / HRA)' : 'No'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-emerald-100 dark:border-emerald-800/40">
                  <span className="text-stone-600 dark:text-stone-400">Primary Goal:</span>
                  <span className="font-medium text-stone-900 dark:text-white capitalize">
                    {onboardingData.taxGoal.replace('-', ' ')}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-stone-600 dark:text-stone-400">Selected Mode:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 capitalize">
                    {onboardingData.calculationMode.replace('-', ' ')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (!isOpen) return null;

  // Portal: dashboard ke transformed sections ke andar overlay navbar
  // (z-40) ke neeche phas jata tha — upar safed strip dikhti thi.
  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        data-lenis-prevent
        onWheel={(e) => e.stopPropagation()}
        className="fixed inset-0 bg-stone-950/70 backdrop-blur-sm flex items-end sm:items-center justify-center z-[90] p-0 sm:p-4"
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          className="bg-[#FFFCF5] dark:bg-[#173A2B] border border-[#E7E2D7] dark:border-[#2F5D46] rounded-t-3xl sm:rounded-3xl shadow-2xl max-w-2xl w-full max-h-[92dvh] sm:max-h-[88vh] flex flex-col overflow-hidden"
        >
          <div className="p-4 sm:p-8 overflow-y-auto" data-lenis-prevent>
            {/* Progress Bar */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-stone-600 dark:text-stone-400">
                  Step {currentStep + 1} of {steps.length}
                </span>
                <button
                  onClick={handleSkip}
                  className="rounded-full border border-stone-300 dark:border-stone-600 px-3.5 py-1.5 text-sm font-semibold text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-700 transition-colors duration-200 active:scale-95"
                >
                  Skip ✕
                </button>
              </div>
              <div className="w-full bg-stone-200 dark:bg-stone-700 rounded-full h-2">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  className="bg-gradient-to-r from-[#1E4D3B] to-[#173D2E] h-2 rounded-full"
                />
              </div>
            </div>

            {/* Step Content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                {renderStepContent()}
              </motion.div>
            </AnimatePresence>

            {/* Navigation — card ke neeche chipka, Next kabhi chhupega nahi */}
            <div className="sticky bottom-0 -mx-4 sm:-mx-8 px-4 sm:px-8 py-3 mt-8 flex items-center justify-between bg-[#FFFCF5]/95 dark:bg-[#173A2B]/95 backdrop-blur border-t border-[#E7E2D7] dark:border-[#2F5D46]">
              <button
                onClick={handlePrevious}
                disabled={currentStep === 0}
                className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                  currentStep === 0
                    ? 'bg-stone-100 text-stone-400 cursor-not-allowed'
                    : 'bg-stone-200 dark:bg-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-300 dark:hover:bg-stone-600'
                }`}
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>

              <button
                onClick={handleNext}
                className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-[#1E4D3B] to-[#173D2E] text-white rounded-lg font-medium hover:from-[#173D2E] hover:to-[#1E4D3B] transition-all duration-200 shadow-lg"
              >
                <span>
                  {currentStep === steps.length - 1 ? 'Get Started' : 'Next'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body,
  );
}
