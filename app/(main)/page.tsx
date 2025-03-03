import { Button } from "@/components/ui/button";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle,
  Image,
  Users,
  Zap,
} from "lucide-react";

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

const stats = [
  { label: "Active Users", value: "10,000+", icon: Users },
  { label: "Images Processed", value: "1M+", icon: Image },
  { label: "Accuracy Rate", value: "99.9%", icon: CheckCircle },
];

export default function HomePage() {
  return (
    <main className="overflow-hidden">
      <section className="relative py-6 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="sm:text-center md:max-w-2xl md:mx-auto lg:col-span-6 lg:text-left">
            <h1 className="text-5xl font-bold text-gray-900 tracking-tight sm:text-6xl md:text-7xl">
              AI-Powered Image
              <span className="block text-orange-500 relative">
                Anomaly Detection
                <svg
                  className="absolute -bottom-2 left-0 w-full"
                  viewBox="0 0 300 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M1 5.5C62.3333 3.16667 196.6 0.3 299 8.5"
                    stroke="#f97316"
                    strokeWidth="2"
                  />
                </svg>
              </span>
            </h1>
            <p className="mt-6 text-xl text-gray-500 leading-relaxed">
              Transform your image analysis with cutting-edge AI technology. Our
              platform leverages advanced vector embeddings to detect anomalies
              with unparalleled accuracy and speed.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4 sm:justify-center">
              <a href="/teams">
                <Button className="bg-orange-500 hover:bg-orange-600 text-white rounded-full text-lg px-8 py-4 inline-flex items-center justify-center shadow-lg shadow-orange-500/30 transition-all duration-200 hover:scale-105">
                  Get Started
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </a>
              <Button className="bg-white hover:bg-gray-50 text-gray-900 border border-gray-200 rounded-full text-lg px-8 py-4 inline-flex items-center justify-center">
                Watch Demo
                <svg
                  className="ml-2 h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M8 6.82v10.36c0 .79.87 1.27 1.54.84l8.14-5.18c.62-.39.62-1.29 0-1.69L9.54 5.98C8.87 5.55 8 6.03 8 6.82z" />
                </svg>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Image,
                title: "Vector Embeddings",
                description:
                  "Transform images into high-dimensional vectors for precise pattern recognition and analysis.",
              },
              {
                icon: AlertTriangle,
                title: "Smart Detection",
                description:
                  "Automatically identify irregularities using state-of-the-art machine learning algorithms.",
              },
              {
                icon: Zap,
                title: "Real-time Processing",
                description:
                  "Get instant results with our lightning-fast processing engine and immediate feedback.",
              },
            ].map((feature, index) => (
              <div
                key={feature.title}
                className="relative group"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="h-full bg-white rounded-2xl border border-gray-100 p-8 shadow-lg hover:shadow-xl transition-all duration-200 hover:-translate-y-1">
                  <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-orange-500 text-white mb-6">
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-gray-500 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-6 bg-gradient-to-br from-orange-50 to-purple-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-2 lg:gap-12 lg:items-center">
            <div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="text-4xl font-bold text-gray-900">
                Ready to Transform Your Image Analysis?
              </h2>
              <p className="mt-6 text-xl text-gray-600 leading-relaxed">
                Join thousands of companies using our platform to detect
                anomalies, ensure quality control, and make data-driven
                decisions.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-gray-700">Free trial available</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-gray-700">No credit card required</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-gray-700">Cancel anytime</span>
                </div>
              </div>
            </div>

            <div
              className="mt-12 lg:mt-0 flex justify-center lg:justify-end"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="w-full max-w-md">
                <div className="bg-white rounded-2xl shadow-xl p-8">
                  <h3 className="text-2xl font-semibold text-gray-900 mb-6">
                    Start Your Free Trial
                  </h3>
                  <a href="/teams">
                    <Button className="w-full bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-lg px-8 py-4 shadow-lg shadow-orange-500/30 transition-all duration-200 hover:scale-105">
                      Get Started Now
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </a>
                  <p className="mt-4 text-sm text-center text-gray-500">
                    No credit card required
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
