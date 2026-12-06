import { ImageResponse } from "next/og";
import { getPublicBrandConfig } from "../content/brand";

export const alt = "Yaazh Influence — Creator-led campaigns for colleges";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";
export const dynamic = "force-dynamic";

export default function OpenGraphImage() {
  const { agencyName, serviceRegion } = getPublicBrandConfig();
  const steps = ["01 Brief", "02 Plan", "03 Launch", "04 Report"];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#F8F6F0",
          color: "#111318",
          padding: "56px 64px",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top editorial bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #DDD8CE",
            paddingBottom: "24px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
            }}
          >
            <div
              style={{
                width: "14px",
                height: "14px",
                backgroundColor: "#2845F5",
                borderRadius: "2px",
              }}
            />
            <span
              style={{
                fontSize: "24px",
                fontWeight: 700,
                letterSpacing: "-0.02em",
                color: "#111318",
              }}
            >
              {agencyName}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              fontSize: "16px",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#4A4F5A",
            }}
          >
            {serviceRegion
              ? `Higher Education · ${serviceRegion}`
              : "Higher Education Campaign Management"}
          </div>
        </div>

        {/* Center headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            maxWidth: "960px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              alignSelf: "flex-start",
              backgroundColor: "#EAEEFE",
              color: "#2845F5",
              padding: "8px 16px",
              borderRadius: "4px",
              fontSize: "16px",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Founder-Led Institutional Service
          </div>

          <div
            style={{
              display: "flex",
              fontSize: "68px",
              fontWeight: 700,
              lineHeight: 1.04,
              letterSpacing: "-0.03em",
              color: "#111318",
            }}
          >
            Creator-led campaigns for colleges.
          </div>

          <div
            style={{
              display: "flex",
              fontSize: "26px",
              lineHeight: 1.4,
              color: "#4A4F5A",
              maxWidth: "820px",
            }}
          >
            A single point of contact for planning, creator coordination,
            approvals, and verifiable reporting.
          </div>
        </div>

        {/* Bottom 4-step workflow strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #DDD8CE",
            paddingTop: "24px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "28px",
            }}
          >
            {steps.map((step, index) => (
              <div
                key={step}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "28px",
                }}
              >
                <span
                  style={{
                    fontSize: "18px",
                    fontWeight: 600,
                    color: index === 0 ? "#2845F5" : "#111318",
                    letterSpacing: "0.02em",
                  }}
                >
                  {step}
                </span>
                {index < steps.length - 1 ? (
                  <span style={{ fontSize: "18px", color: "#4A4F5A" }}>→</span>
                ) : null}
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              fontSize: "16px",
              color: "#4A4F5A",
            }}
          >
            Admissions · Events · Programs · Storytelling
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
