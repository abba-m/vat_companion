import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../config/database";

interface PurchaseAttributes {
  id: number;
  itemName: string;
  amount: number;
  vatAmount: number;
  totalAmount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface PurchaseCreationAttributes extends Optional<
  PurchaseAttributes,
  "id" | "createdAt" | "updatedAt"
> {}

class Purchase
  extends Model<PurchaseAttributes, PurchaseCreationAttributes>
  implements PurchaseAttributes
{
  public id!: number;
  public itemName!: string;
  public amount!: number;
  public vatAmount!: number;
  public totalAmount!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Purchase.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    itemName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    vatAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    totalAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: "purchases",
    timestamps: true,
  }
);

export { Purchase, PurchaseAttributes };
