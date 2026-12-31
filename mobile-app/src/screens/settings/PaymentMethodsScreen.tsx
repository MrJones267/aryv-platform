/**
 * @fileoverview Payment Methods management screen
 * @author Oabona-Majoko
 * @created 2025-01-27
 * @lastModified 2026-12-31
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { colors } from '../../theme';
import { paymentApi, SavedPaymentMethod } from '../../services/api';
import logger from '../../services/LoggingService';
import { useI18n } from '../../i18n/I18nContext';

const log = logger.createLogger('PaymentMethodsScreen');

interface PaymentMethodsScreenProps {
  navigation: { navigate: (screen: string, params?: Record<string, unknown>) => void; goBack: () => void };
}

interface PaymentMethod {
  id: string;
  type: 'card' | 'bank' | 'mobile';
  name: string;
  last4?: string;
  expiryDate?: string;
  phone?: string;
  provider?: string;
  isDefault: boolean;
  icon: string;
}

const PaymentMethodsScreen: React.FC<PaymentMethodsScreenProps> = ({ navigation }) => {
  const { t } = useI18n();
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadPaymentMethods();
  }, []);

  const loadPaymentMethods = async () => {
    setIsLoading(true);
    try {
      const response = await paymentApi.getPaymentMethods();
      if (response.success && response.data) {
        setPaymentMethods(response.data.map(mapSavedMethod));
      }
    } catch (error) {
      log.info('Error loading payment methods, using defaults:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const mapSavedMethod = (m: SavedPaymentMethod): PaymentMethod => ({
    id: m.id,
    type: m.type === 'mobile_money' ? 'mobile' : m.type === 'card' ? 'card' : 'bank',
    name: m.label,
    last4: m.last4,
    expiryDate: m.expiryDate,
    phone: m.phone,
    provider: m.provider,
    isDefault: m.isDefault,
    icon: m.type === 'card' ? 'credit-card' : 'phone-android',
  });

  const handleSetDefault = async (id: string): Promise<void> => {
    try {
      await paymentApi.setDefaultPaymentMethod(id);
      setPaymentMethods(methods =>
        methods.map(method => ({
          ...method,
          isDefault: method.id === id,
        }))
      );
    } catch (error) {
      // Optimistic update even on failure
      setPaymentMethods(methods =>
        methods.map(method => ({
          ...method,
          isDefault: method.id === id,
        }))
      );
    }
  };

  const handleDeletePaymentMethod = (id: string, name: string): void => {
    Alert.alert(
      t('st.deletePaymentMethod'),
      t('st.confirmRemove', { name }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              await paymentApi.removePaymentMethod(id);
            } catch (error) {
              // Remove locally anyway
            }
            setPaymentMethods(methods => methods.filter(method => method.id !== id));
          },
        },
      ]
    );
  };

  const renderHeader = (): React.ReactNode => (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Icon name="arrow-back" size={24} color={colors.text.primary} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{t('nav.paymentMethods')}</Text>
      {/* Keeps the title centred opposite the back arrow. */}
      <View style={styles.headerSpacer} />
    </View>
  );

  const renderPaymentMethod = (method: PaymentMethod): React.ReactNode => (
    <View key={method.id} style={styles.paymentMethodCard}>
      <View style={styles.paymentMethodInfo}>
        <View style={styles.paymentMethodIcon}>
          <Icon name={method.icon} size={24} color={colors.primary} />
        </View>
        <View style={styles.paymentMethodDetails}>
          <View style={styles.paymentMethodHeader}>
            <Text style={styles.paymentMethodName}>{method.name}</Text>
            {method.isDefault && (
              <View style={styles.defaultBadge}>
                <Text style={styles.defaultBadgeText}>{t('st.default')}</Text>
              </View>
            )}
          </View>
          {method.last4 && (
            <Text style={styles.paymentMethodSubtitle}>
              •••• •••• •••• {method.last4}
            </Text>
          )}
          {method.phone && (
            <Text style={styles.paymentMethodSubtitle}>
              {method.phone}
            </Text>
          )}
          {method.expiryDate && (
            <Text style={styles.paymentMethodExpiry}>
              Expires {method.expiryDate}
            </Text>
          )}
        </View>
      </View>
      
      <View style={styles.paymentMethodActions}>
        {!method.isDefault && (
          <TouchableOpacity
            onPress={() => handleSetDefault(method.id)}
            style={styles.actionButton}
          >
            <Text style={styles.actionButtonText}>{t('st.setDefault')}</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={() => handleDeletePaymentMethod(method.id, method.name)}
          style={[styles.actionButton, styles.deleteButton]}
        >
          <Icon name="delete" size={20} color={colors.error} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {renderHeader()}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {paymentMethods.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('st.yourPaymentMethods')}</Text>
            {paymentMethods.map(renderPaymentMethod)}
          </View>
        )}
        
        <View style={styles.section}>
          {/* Cards are not accepted. The card form that was here sent the full
              card number and CVV to our server, which must never hold them.
              Mobile money accounts cannot be added until a provider is
              connected; ones saved earlier are still listed for removal. */}
          <View style={styles.cashNote}>
            <Icon name="payments" size={22} color={colors.primary} />
            <Text style={styles.cashNoteText}>
              {t('st.payYourDriverInCash')}
            </Text>
          </View>
        </View>
      </ScrollView>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  cashNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  cashNoteText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    color: colors.text.secondary,
    lineHeight: 20,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  headerSpacer: {
    width: 24,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  content: {
    flex: 1,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text.primary,
    marginBottom: 16,
  },
  paymentMethodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  paymentMethodInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  paymentMethodIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.background.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  paymentMethodDetails: {
    flex: 1,
  },
  paymentMethodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  paymentMethodName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginRight: 8,
  },
  defaultBadge: {
    backgroundColor: colors.success,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  defaultBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text.inverse,
  },
  paymentMethodSubtitle: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: 2,
  },
  paymentMethodExpiry: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  paymentMethodActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: colors.background.primary,
    marginLeft: 8,
  },
  actionButtonText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
  },
  deleteButton: {
    paddingHorizontal: 8,
  },
});

export default PaymentMethodsScreen;