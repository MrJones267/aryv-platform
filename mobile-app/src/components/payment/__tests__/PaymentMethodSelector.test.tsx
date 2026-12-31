/**
 * @fileoverview Tests for the payment methods a rider is offered
 * @author Oabona-Majoko
 * @created 2026-12-31
 * @lastModified 2026-12-31
 *
 * Mobile money and the wallet were selectable although neither could settle,
 * so a rider was left holding a seat that could never be paid for.
 */

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import PaymentMethodSelector from '../PaymentMethodSelector';
import { CashPaymentService } from '../../../services/CashPaymentService';

jest.mock('../../../i18n/I18nContext', () => ({
  useI18n: () => ({ t: (key: string) => key }),
}));
jest.mock('../../../services/CashPaymentService', () => ({
  CashPaymentService: { canMakeCashPayment: jest.fn() },
}));
jest.mock('../../../services/CurrencyService', () => ({
  CurrencyService: { getUserCurrencies: jest.fn(), formatAmount: jest.fn() },
}));

const canPay = CashPaymentService.canMakeCashPayment as jest.Mock;

jest.setTimeout(30000);

describe('PaymentMethodSelector', () => {
  const renderSelector = (onMethodSelect = jest.fn()) => ({
    onMethodSelect,
    ...render(
      <PaymentMethodSelector
        amount={50}
        selectedMethod={null}
        onMethodSelect={onMethodSelect}
        showCurrencySelector={false}
      />
    ),
  });

  it('offers cash, and not mobile money or the wallet', async () => {
    canPay.mockResolvedValue({ canPay: true, trustScore: 80 });
    const screen = renderSelector();
    await waitFor(() => expect(screen.queryByText('paySel.checking')).toBeNull());

    expect(screen.queryByText('paySel.mobileMoney')).toBeNull();
    expect(screen.queryByText('paySel.wallet')).toBeNull();

    fireEvent.press(screen.getByText('paySel.cash'));
    expect(screen.onMethodSelect).toHaveBeenCalledWith('cash');
  });

  it('does not let a rider choose a card', async () => {
    canPay.mockResolvedValue({ canPay: true, trustScore: 80 });
    const screen = renderSelector();
    await waitFor(() => expect(screen.queryByText('paySel.checking')).toBeNull());

    fireEvent.press(screen.getByText('paySel.card'));
    expect(screen.onMethodSelect).not.toHaveBeenCalled();
  });
});
