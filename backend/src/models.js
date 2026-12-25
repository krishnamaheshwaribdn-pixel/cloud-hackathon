import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const userSchema = new Schema({ name:String, email:{type:String,unique:true}, passwordHash:String, role:{type:String,enum:['admin','tenant'],default:'tenant'}, tenantId:String }, {timestamps:true});
const hostSchema = new Schema({ hostNo:Number, name:String, physicalCores:Number, ramGb:Number, vcpuCapacity:Number, status:{type:String,default:'online'} }, {timestamps:true});
const vmSchema = new Schema({ name:String, tenantId:String, vcpu:Number, ramGb:Number, image:String, hostId:{type:Schema.Types.ObjectId,ref:'Host'}, status:{type:String,enum:['Running','Stopped','Terminated'],default:'Running'}, createdAt:{type:Date,default:Date.now} }, {timestamps:true});
const eventSchema = new Schema({ tenantId:String, vmId:{type:Schema.Types.ObjectId,ref:'VM'}, vmName:String, vcpu:Number, ramGb:Number, type:String, hostFrom:String, hostTo:String, at:{type:Date,default:Date.now}, details:String }, {timestamps:false});
export const User=model('User',userSchema); export const Host=model('Host',hostSchema); export const VM=model('VM',vmSchema); export const Event=model('Event',eventSchema);
