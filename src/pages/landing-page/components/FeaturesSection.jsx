import React from 'react';
import Icon from '../../../components/AppIcon';

const FeaturesSection = () => {
  const features = [
    {
      id: 1,
      icon: "Shield",
      title: "Web3 Security",
      description: "Your funds are secured by blockchain technology. Smart contracts ensure transparent and tamper-proof betting with complete decentralization.",
      color: "text-success",
      bgColor: "bg-success/10"
    },
    {
      id: 2,
      icon: "Umbrella",
      title: "Match Insurance",
      description: "Every bet comes with built-in insurance protection. Get partial refunds on cancelled matches and protection against unforeseen circumstances.",
      color: "text-accent",
      bgColor: "bg-accent/10"
    },
    {
      id: 3,
      icon: "Coins",
      title: "Flare Token Integration",
      description: "Seamless betting with Flare tokens. Fast transactions, low fees, and instant payouts directly to your Web3 wallet with full transparency.",
      color: "text-primary",
      bgColor: "bg-primary/10"
    }
  ];

  return (
    <section className="py-20 px-5 bg-muted/5">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Why Choose FlareFootball?
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Experience the next generation of sports betting with cutting-edge Web3 technology and comprehensive match protection.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features?.map((feature) => (
            <div
              key={feature?.id}
              className="group p-8 rounded-2xl border border-border bg-card hover:bg-card/80 transition-all duration-300 hover:shadow-elevation-2 hover:-translate-y-1"
            >
              {/* Feature Icon */}
              <div className={`w-16 h-16 ${feature?.bgColor} rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                <Icon 
                  name={feature?.icon} 
                  size={28} 
                  className={feature?.color}
                />
              </div>

              {/* Feature Content */}
              <div>
                <h3 className="text-xl font-semibold text-card-foreground mb-4">
                  {feature?.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature?.description}
                </p>
              </div>

              {/* Hover Effect */}
              <div className="mt-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="flex items-center text-primary text-sm font-medium">
                  <span>Learn more</span>
                  <Icon name="ArrowRight" size={16} className="ml-2" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-16">
          <div className="inline-flex items-center space-x-2 px-6 py-3 bg-primary/10 rounded-full text-primary text-sm font-medium">
            <Icon name="Sparkles" size={16} />
            <span>Join thousands of satisfied bettors on FlareFootball</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;