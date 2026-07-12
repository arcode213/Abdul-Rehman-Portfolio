import { Schema, model, Document } from 'mongoose';

export interface ISkill extends Document {
  name: string;
  proficiency: number;
  category: string;
  iconName: string;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SkillSchema = new Schema<ISkill>(
  {
    name: {
      type: String,
      required: [true, 'Skill name is required'],
      trim: true,
    },
    proficiency: {
      type: Number,
      required: [true, 'Proficiency level is required'],
      min: [0, 'Proficiency must be between 0 and 100'],
      max: [100, 'Proficiency must be between 0 and 100'],
    },
    category: {
      type: String,
      required: [true, 'Skill category is required'],
      trim: true,
    },
    iconName: {
      type: String,
      default: 'code',
      trim: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

SkillSchema.index({ category: 1 });
SkillSchema.index({ isFeatured: -1 });

export const Skill = model<ISkill>('Skill', SkillSchema);
