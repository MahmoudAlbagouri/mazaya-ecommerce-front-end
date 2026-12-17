<script setup lang="ts">
import type { AdminOrder } from '~/types/models';

/** The paper that goes into the bag (80 mm printer or A4). Not a tax invoice. */
defineProps<{ order: AdminOrder }>();
const { price, dateTime } = useLocalized();
const { brandName } = useBrand();
</script>

<template>
  <Teleport to="body">
    <section class="slip" dir="rtl" lang="ar">
      <p class="slip__store">{{ brandName }}</p>
      <p class="slip__number"><bdi>{{ order.number }}</bdi></p>
      <p class="slip__phone"><bdi>{{ displayPhone(order.phone) }}</bdi></p>
      <p>{{ dateTime(order.createdAt) }}</p>
      <table>
        <thead><tr><th>الصنف</th><th>الكمية</th><th>السعر</th></tr></thead>
        <tbody>
          <tr v-for="item in order.items" :key="item.id">
            <td>{{ item.name }}<small v-if="item.size"> - {{ item.size }}</small><small v-if="item.sku"><br />{{ item.sku }}</small></td>
            <td>{{ item.quantity }}</td>
            <td>{{ price(item.unitPrice * item.quantity) }}</td>
          </tr>
        </tbody>
      </table>
      <p class="slip__total">المطلوب عند الاستلام: {{ price(order.total) }}</p>
      <p class="slip__note">ورقة تجهيز، ليست فاتورة ضريبية.</p>
    </section>
  </Teleport>
</template>

<style scoped>
.slip {
  display: none;
}
@media print {
  .slip {
    display: block;
    max-inline-size: 76mm;
    margin-inline: auto;
    color: #000;
    font-size: 12px;
    text-align: center;
  }
  .slip__store {
    font-weight: 800;
    font-size: 16px;
  }
  .slip__number {
    font-size: 40px;
    font-weight: 900;
    line-height: 1.15;
    letter-spacing: 2px;
  }
  .slip__phone {
    font-size: 18px;
    font-weight: 700;
  }
  .slip table {
    margin-block: 8px;
    border-block: 1px dashed #000;
    text-align: start;
  }
  .slip th,
  .slip td {
    padding: 4px 2px;
    vertical-align: top;
  }
  .slip td:nth-child(2) {
    font-size: 16px;
    font-weight: 800;
    text-align: center;
  }
  .slip td:last-child {
    white-space: nowrap;
  }
  .slip__total {
    font-size: 16px;
    font-weight: 800;
  }
  .slip__note {
    font-size: 10px;
  }
}
</style>
