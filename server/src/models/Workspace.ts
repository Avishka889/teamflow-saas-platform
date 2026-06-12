import { Schema, model, Document, Types } from 'mongoose';

export interface IWorkspaceMember {
  user: Types.ObjectId;
  role: 'admin' | 'member';
}

export interface IWorkspace {
  name: string;
  description?: string;
  owner: Types.ObjectId;
  members: IWorkspaceMember[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IWorkspaceDocument extends IWorkspace, Document {}

const workspaceSchema = new Schema<IWorkspaceDocument>(
  {
    name: {
      type: String,
      required: [true, 'Workspace name is required'],
      trim: true,
      maxlength: [50, 'Workspace name cannot exceed 50 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [200, 'Workspace description cannot exceed 200 characters'],
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Workspace owner is required'],
    },
    members: [
      {
        user: {
          type: Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        role: {
          type: String,
          enum: ['admin', 'member'],
          default: 'member',
        },
        _id: false,
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const Workspace = model<IWorkspaceDocument>('Workspace', workspaceSchema);
