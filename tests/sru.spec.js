// Run inside full-flow-check's live qualification after the practice briefing.
const {expect}=require('@playwright/test');
module.exports=async function checkAirControl(page,drag){
  const slider=page.locator('#sru-air-input');
  await expect(slider).toHaveValue('26');
  await drag('#sru-air-input',0.32);
  const value=await slider.inputValue();
  await expect(slider).not.toHaveValue('26');
  await expect(page.locator('#sru-air-value')).toContainText(value+'%');
  console.log('PASS SRU air slider and readout');
};
