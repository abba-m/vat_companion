import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../config/database";

interface SaleAttributes {
  id: number;
  itemName: string;
  amount: number;
  vatAmount: number;
  totalAmount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface SaleCreationAttributes extends Optional<
  SaleAttributes,
  "id" | "createdAt" | "updatedAt"
> {}

class Sale
  extends Model<SaleAttributes, SaleCreationAttributes>
  implements SaleAttributes
{
  public id!: number;
  public itemName!: string;
  public amount!: number;
  public vatAmount!: number;
  public totalAmount!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Sale.init(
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
    tableName: "sales",
    timestamps: true,
  }
);

export { Sale, SaleAttributes };
