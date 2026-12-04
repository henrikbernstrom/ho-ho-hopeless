import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { XrayVisualizer } from './XrayVisualizer';

const props = { shape: 'box-tall', wrappingVariant: 1, xrayLabel: 'A: B', scanState: 'revealed', scanRun: 0, onScanEnd() {} } as const;

describe('XrayVisualizer', () => {
  it("shows a package's own X-ray drawing when it has one", () => {
    const { getByTestId } = render(<XrayVisualizer {...props} packageId="unc-013" />);
    expect(getByTestId('xray-layer').textContent).toContain('FRAGILE: VERY');
  });

  it('draws the wireless extension cord without its cable', () => {
    const { getByTestId } = render(<XrayVisualizer {...props} shape="box-square" packageId="unc-010" />);
    expect(getByTestId('xray-layer').textContent).toContain('CABLE: NONE');
  });

  it('draws the ladder without its rungs', () => {
    const { getByTestId } = render(<XrayVisualizer {...props} packageId="unc-004" />);
    expect(getByTestId('xray-layer').textContent).toContain('RUNGS: 0');
  });

  it('draws the umbrella with a mesh canopy', () => {
    const { getByTestId } = render(<XrayVisualizer {...props} packageId="unc-008" />);
    expect(getByTestId('xray-layer').textContent).toContain('CANOPY: MESH');
  });

  it('draws the torch and the transparent roll in their own cylinders', () => {
    const torch = render(<XrayVisualizer {...props} shape="cylinder" packageId="unc-006" />);
    expect(torch.getByTestId('xray-layer').textContent).toContain('BATTERY: NONE');
    torch.unmount();
    const roll = render(<XrayVisualizer {...props} shape="cylinder" packageId="unc-009" />);
    expect(roll.getByTestId('xray-layer').textContent).toContain('HIDES: NOTHING');
  });

  it('keeps the generic cylinder neutral', () => {
    const { getByTestId } = render(<XrayVisualizer {...props} shape="cylinder" />);
    expect(getByTestId('xray-layer').textContent).toContain('VOID: 71%');
  });

  it('draws the snow globe without its snow', () => {
    const { getByTestId } = render(<XrayVisualizer {...props} shape="irregular" packageId="unc-003" />);
    expect(getByTestId('xray-layer').textContent).toContain('SNOW: NONE');
  });

  it('draws the inflatable dartboard', () => {
    const { getByTestId } = render(<XrayVisualizer {...props} shape="irregular" packageId="unc-001" />);
    expect(getByTestId('xray-layer').textContent).toContain('AIR: TEMPORARY');
  });

  it('draws the paper bookmark with a QR code', () => {
    const { getByTestId } = render(<XrayVisualizer {...props} shape="envelope" packageId="unc-007" />);
    expect(getByTestId('xray-layer').textContent).toContain('PLACE: NOT YOURS');
  });

  it('draws the fireproof matches', () => {
    const { getByTestId } = render(<XrayVisualizer {...props} shape="box-square" packageId="unc-011" />);
    expect(getByTestId('xray-layer').textContent).toContain('LIT: 0/50');
  });

  it('draws the paper fire blanket', () => {
    const { getByTestId } = render(<XrayVisualizer {...props} shape="box-square" packageId="unc-005" />);
    expect(getByTestId('xray-layer').textContent).toContain('FLAMMABLE: VERY');
  });

  it('draws the waterproof tea bags', () => {
    const { getByTestId } = render(<XrayVisualizer {...props} shape="box-square" packageId="unc-002" />);
    expect(getByTestId('xray-layer').textContent).toContain('DRY: 100%');
  });

  it("falls back to the shape's generic silhouette", () => {
    const { getByTestId } = render(<XrayVisualizer {...props} packageId="unc-012" />);
    expect(getByTestId('xray-layer').textContent).toContain('LENGTH: MOSTLY');
  });
});
