export default function BlogArticleContent({ id }: { id: string }) {
  if (id === 'carbon-accounting-software') {
    return (
      <>
        <div>
            <h2>
              Rising demand for carbon accounting software
            </h2>
            <p>
              The global market value of Carbon Accounting software is on the rise. Recent
              research predicts that the market, with a valuation at USD $12.73 billion in
              2022, will undergo consistent growth in the ensuing years.
            </p>
          </div>
        
          <div>
            <h2>Carbon Neutral Industries</h2>
            <p>
              In 2023, the market value is predicted to rise to $15.31 billion. This is
              expected to grow up to $64.39 billion in 2030. With Compound Annual Growth
              Rate (CAGR) at 22.8% the future sees a significant rise in the demand for
              carbon accounting tools.
            </p>
            <p>
              New and innovative software solutions designed to address business and
              government needs will emerge as the market for climate-related risk and
              financial data grows.
            </p>
          </div>
        
          <div>
            <h2>What is carbon accounting?</h2>
            <p>
              As a carbon footprint consultant would advise, carbon accounting involves
              tracking, managing, and reporting carbon emissions, or the amount of
              greenhouse gas (GHG) emissions a company produces or is associated with in
              their operations and through their value chain. This helps businesses
              understand their environmental impact as it relates to climate change, set
              net zero carbon targets, mitigate their risk against climate- related
              regulations, and work towards achieving their larger corporate
              sustainability objectives.
            </p>
            <p>
              Through carbon footprint consulting and the use of carbon accounting
              software, businesses can ease the process of quantifying and reporting their
              emissions, reduce their carbon emissions, and reach their sustainability
              goals. Carbon Accounting, in simpler terms, can be outlined in the
              infographic below.
            </p>
          </div>
      </>
    );
  }

  return (
    <>
      <div>
          <p>
            Navigating Scope 2 emissions often feels like choosing between the
            &ldquo;physical reality&rdquo; of your local power grid and the
            &ldquo;contractual reality&rdquo; of your green energy purchases. To keep
            your reporting credible and compliant, the GHG Protocol requires{' '}
            <strong>Dual Reporting</strong>, meaning you must disclose both
            location-based and market-based figures side-by-side.
          </p>
          <p>
            While location-based data grounds your footprint in the actual carbon
            intensity of your regional wires, the market-based method highlights the
            impact of your specific investments in renewable energy. By reporting both,
            you avoid the trap of accidental greenwashing and provide stakeholders with a
            transparent view of both your operational efficiency and your procurement
            power.
          </p>
          <p>
            Mastering this two-pronged approach is the single most important step in
            turning complex utility bills into a clear, defensible climate strategy.
          </p>
        </div>
    </>
  );
}
