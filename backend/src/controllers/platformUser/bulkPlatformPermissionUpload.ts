import { Request, Response } from "express";
import * as XLSX from 'xlsx'
import { UploadedFile } from "express-fileupload";
import { prisma } from "../../prisma/lib/prisma";

export const addPlatformsPermissionsWithExcels = async (
    req: Request,
    res: Response
) => {
    const { id, userType } = req.user!;

    const file = req.files?.file as UploadedFile | undefined;

    if (!id) {
        return res.status(401).json({
            success: false,
            message: "Not authorized login"
        });
    }

    if (userType !== "PLATFORM_USER") {
        return res.status(401).json({
            success: false,
            message: "Platform User required"
        });
    }

    if (!file) {
        return res.status(400).json({
            success: false,
            message: "Excel file is required"
        });
    }

    try {
        const workbook = XLSX.read(file.data, { type: "buffer" });

        const sheetName = workbook.SheetNames[0];

        if (!sheetName) {
            return res.status(400).json({
                success: false,
                message: "Excel sheet not found"
            });
        }

        const sheet = workbook.Sheets[sheetName];

        const sheetData = XLSX.utils.sheet_to_json<any>(sheet);

        if (!sheetData.length) {
            return res.status(400).json({
                success: false,
                message: "Excel sheet is empty"
            });
        }

        const permissionCode = sheetData.map((p: any) =>  (p["Permission_code"] ?? "").trim())
        const isPermissionExists = await prisma.permission.findMany({
            where: {
                permissionCode: {
                    in: permissionCode
                }
            }
        })
        const existingCodes = isPermissionExists.map((p: any) => p.permissionCode)
        if (isPermissionExists.length > 0) {
            return res.status(403).json({
                success: true,
                message: 'Some permission code already exists in master.',
                existingCodes: existingCodes
            })
        }
        const data = await prisma.permission.createMany({
                    data: sheetData.map((permission: any) => ({
                        permissionCode: permission.Permission_Code,
                        permissionName: permission.Permission_Name,
                        description: permission.Permission_Description ? permission.Permission_Description : '',
                    }))
                })
        return res.status(200).json({
            success: true,
            message: "Permissios are add successfully",
        });

    } catch (error) {
        console.error("Excel import error:", error);

        return res.status(500).json({
            success: false,
            message: `Server error: ${
                error instanceof Error ? error.message : "Unknown error"
            }`
        });
    }
};