import Util from './util.js'
import SystemDemo from './systemdemo.js'
import { authAPI, syncAPI } from '../api/index.js'

//这个函数在整个wps加载项中是第一个执行的
function OnAddinLoad(ribbonUI){
    if (typeof (window.Application.ribbonUI) != "object"){
		window.Application.ribbonUI = ribbonUI
    }
    
    if (typeof (window.Application.Enum) != "object") { // 如果没有内置枚举值
        window.Application.Enum = Util.WPS_Enum
    }

    //这几个导出函数是给外部业务系统调用的
    window.openOfficeFileFromSystemDemo = SystemDemo.openOfficeFileFromSystemDemo
    window.InvokeFromSystemDemo = SystemDemo.InvokeFromSystemDemo

    window.Application.PluginStorage.setItem("EnableFlag", false) //往PluginStorage中设置一个标记，用于控制两个按钮的置灰
    window.Application.PluginStorage.setItem("ApiEventFlag", false) //往PluginStorage中设置一个标记，用于控制ApiEvent的按钮label
    return true
}

var WebNotifycount = 0;
function OnAction(control) {
    const eleId = control.Id
    switch (eleId) {
        case "btnShowMsg":
            {
                const doc = window.Application.ActiveWorkbook
                if (!doc) {
                    alert("当前没有打开任何文档")
                    return
                }
                alert(doc.Name)
            }
            break;
        case "btnIsEnbable":
            {
                let bFlag = window.Application.PluginStorage.getItem("EnableFlag")
                window.Application.PluginStorage.setItem("EnableFlag", !bFlag)
                
                //通知wps刷新以下几个按饰的状态
                window.Application.ribbonUI.InvalidateControl("btnIsEnbable")
                window.Application.ribbonUI.InvalidateControl("btnShowDialog") 
                window.Application.ribbonUI.InvalidateControl("btnShowTaskPane") 
                //window.Application.ribbonUI.Invalidate(); 这行代码打开则是刷新所有的按钮状态
                break
            }
        case "btnTest":
            {
                const doc = window.Application.ActiveWorkbook
                if (!doc) {
                    alert("当前没有打开任何文档")
                    return
                }
                // 在当前单元格写入测试数据
                let curSheet = window.Application.ActiveSheet
                if (curSheet) {
                    curSheet.Cells.Item(1, 1).Formula = "测试按钮已点击: " + new Date().toLocaleString()
                    alert("测试成功！已在 A1 单元格写入数据")
                }
            }
            break
        case "btnSyncSubmit":
            {
                const doc = window.Application.ActiveWorkbook
                if (!doc) {
                    alert("当前没有打开任何文档")
                    return
                }

                // 检查是否已登录天玑系统
                const isLoggedIn = window.Application.PluginStorage.getItem("tianji_logged_in")

                if (!isLoggedIn) {
                    // 显示登录提示对话框
                    window.Application.ShowDialog(
                        Util.GetUrlPath() + Util.GetRouterHash() + "/login-prompt",
                        "天玑系统登录",
                        500,
                        450,
                        true  // 模态对话框
                    )
                    return
                }

                // 已登录，显示登录用户信息
                const username = window.Application.PluginStorage.getItem("tianji_username")

                // 获取当前选中的区域
                let selection = window.Application.Selection
                if (!selection || selection.Rows.Count === 0) {
                    alert("请先选择要提报的数据")
                    return
                }

                // 不再强制要求选择表头，可以只选择数据行

                // 同步提报到天玑系统
                let curSheet = window.Application.ActiveSheet
                if (curSheet) {
                    try {
                        // 获取选中区域的数据
                        let selectedData = extractSelectedData(selection)

                        if (selectedData.length === 0) {
                            alert("选中的区域没有有效数据")
                            return
                        }

                        // 显示提取的数据信息
                        alert(`已选择 ${selectedData.length} 行数据，准备提交...`)

                        // 调用API提交数据
                        submitDataToBackend(selectedData)

                    } catch (error) {
                        alert("数据提取失败: " + error.message)
                    }
                }
            }
            break
        case "btnLogout":
            {
                // 检查是否已登录
                const isLoggedIn = window.Application.PluginStorage.getItem("tianji_logged_in")

                if (!isLoggedIn) {
                    alert("您当前未登录")
                    return
                }

                // 获取用户信息
                const username = window.Application.PluginStorage.getItem("tianji_username")
                const nickname = window.Application.PluginStorage.getItem("tianji_nickname")
                const roleName = window.Application.PluginStorage.getItem("tianji_role_name")
                const token = window.Application.PluginStorage.getItem("tianji_token")

                // 显示用户信息
                const displayName = nickname || username || '未知'
                const displayRole = roleName || '普通用户'

                // 确认退出
                if (confirm(`确定要退出登录吗？\n\n用户名: ${displayName}\n角色: ${displayRole}`)) {
                    // 调用后台退出登录接口
                    handleLogout(token, username)
                }
            }
            break
        default:
            break
    }
    return true
}

function GetImage(control) {
    const eleId = control.Id
    switch (eleId) {
        case "btnShowMsg":
            return "images/1.svg"
        case "btnShowDialog":
            return "images/2.svg"
        case "btnShowTaskPane":
            return "images/3.svg"
        case "btnSyncSubmit":
            return "images/newFromTemp.svg"
        case "btnLogout":
            return "images/logout.svg"
        default:
    }
    return "images/newFromTemp.svg"
}

function OnGetEnabled(control) {
    const eleId = control.Id
    switch (eleId) {
        case "btnShowMsg":
            return true
        case "btnShowDialog":
            {
                let bFlag = window.Application.PluginStorage.getItem("EnableFlag")
                return bFlag
            }
        case "btnShowTaskPane":
            {
                let bFlag = window.Application.PluginStorage.getItem("EnableFlag")
                return bFlag
            }
        default:
            break
    }
    return true
}

function OnGetVisible(control){
    const eleId = control.Id
    return true
}

function OnGetLabel(control){
    const eleId = control.Id
    switch (eleId) {
        case "btnIsEnbable":
            {
                let bFlag = window.Application.PluginStorage.getItem("EnableFlag")
                return bFlag ?  "按钮Disable" : "按钮Enable"
            }
        case "btnApiEvent":
            {
                let bFlag = window.Application.PluginStorage.getItem("ApiEventFlag")
                return bFlag ? "清除新建文件事件" : "注册新建文件事件"
            }    
    }
    return ""
}

function OnNewDocumentApiEvent(doc){
    alert("新建文件事件响应，取文件名: " + doc.Name)
}

/**
 * 从选中的区域提取数据并转换为JSON格式（高性能版本，自动读取表头）
 * @param {Object} selection - WPS选中的区域对象
 * @returns {Array} 返回包含所有行数据的数组
 */
function extractSelectedData(selection) {
    const data = []
    const rowCount = selection.Rows.Count
    const colCount = selection.Columns.Count

    // 获取选中区域的起始行列
    const startRow = selection.Row
    const startCol = selection.Column

    // 获取当前工作表
    const sheet = selection.Worksheet

    // 判断是否包含表头行（假设表头在第1行）
    const includesHeader = (startRow === 1)

    let headerRow = null
    let dataStartIndex = 0

    if (includesHeader) {
        // 如果选中区域包含表头，使用 Value2 一次性获取所有数据
        const allValues = selection.Value2

        if (!Array.isArray(allValues)) {
            return data
        }

        // 如果是二维数组，取第一行；如果是一维数组，直接使用
        headerRow = Array.isArray(allValues[0]) ? allValues[0] : allValues
        dataStartIndex = 1 // 从第二行开始是数据
    } else {
        // 如果选中区域不包含表头，从第1行读取表头
        // 构建表头区域：第1行，从startCol开始，列数与选中区域相同
        const headerRange = sheet.Range(
            sheet.Cells.Item(1, startCol),
            sheet.Cells.Item(1, startCol + colCount - 1)
        )

        const headerValues = headerRange.Value2

        // 处理 headerValues：可能是单个值、一维数组或二维数组
        if (Array.isArray(headerValues)) {
            // 如果是二维数组（多行），取第一行
            if (Array.isArray(headerValues[0])) {
                headerRow = headerValues[0]
            } else {
                // 如果是一维数组，直接使用
                headerRow = headerValues
            }
        } else {
            // 如果是单个值，转换为数组
            headerRow = [headerValues]
        }

        dataStartIndex = 0 // 选中的所有行都是数据
    }

    // 处理表头，过滤无效列
    const headers = []
    const validColumns = [] // 记录有效列的索引

    for (let col = 0; col < headerRow.length; col++) {
        const headerValue = headerRow[col]

        // 转换为字符串并去除空格
        const headerString = (headerValue === null || headerValue === undefined) ? "" : String(headerValue).trim()

        // 过滤掉空表头和默认列名（如 Column1, Column2 等）
        const isDefaultColumnName = /^Column\d+$/i.test(headerString)
        const isEmptyHeader = headerString === ""

        if (!isDefaultColumnName && !isEmptyHeader) {
            headers.push(headerString)
            validColumns.push(col) // 记录这是一个有效列
        }
    }

    // 如果没有有效列，直接返回
    if (validColumns.length === 0) {
        return data
    }

    // 获取数据区域的值
    const allValues = selection.Value2

    if (!Array.isArray(allValues)) {
        return data
    }

    // 从数据起始行开始提取数据
    for (let row = dataStartIndex; row < allValues.length; row++) {
        const rowData = {}
        let hasData = false

        const currentRow = Array.isArray(allValues[row]) ? allValues[row] : [allValues[row]]

        // 只处理有效列
        for (let i = 0; i < validColumns.length; i++) {
            const col = validColumns[i]
            const value = currentRow[col]

            // 转换为字符串，处理null/undefined
            const stringValue = (value === null || value === undefined) ? "" : String(value)

            // 使用表头作为键名
            rowData[headers[i]] = stringValue

            // 检查是否有非空数据
            if (stringValue.trim() !== "") {
                hasData = true
            }
        }

        // 只添加有数据的行
        if (hasData) {
            data.push(rowData)
        }
    }

    return data
}

/**
 * 提交数据到后端API
 * @param {Array} data - 要提交的数据数组
 */
async function submitDataToBackend(data) {
    try {
        // 调用数据提交API
        const result = await syncAPI.submitData(data)

        if (result.success) {
            alert("数据提交成功！")
        } else {
            throw new Error(result.message || '数据提交失败')
        }
    } catch (error) {
        alert("数据提交失败: " + error.message)
    }
}

/**
 * 处理退出登录
 * @param {String} token - 登录令牌
 * @param {String} username - 用户名
 */
async function handleLogout(token, username) {
    try {
        // 调用退出登录API
        const result = await authAPI.logout()

        if (result.success) {
            // 清除本地登录状态和用户信息
            window.Application.PluginStorage.setItem("tianji_logged_in", false)
            window.Application.PluginStorage.setItem("tianji_token", "")
            window.Application.PluginStorage.setItem("tianji_username", "")
            window.Application.PluginStorage.setItem("tianji_nickname", "")
            window.Application.PluginStorage.setItem("tianji_avatar", "")
            window.Application.PluginStorage.setItem("tianji_user_id", "")
            window.Application.PluginStorage.setItem("tianji_role_name", "")
            window.Application.PluginStorage.setItem("tianji_login_time", "")
            window.Application.PluginStorage.setItem("tianji_user_info", "")

            alert("已成功退出登录")
        } else {
            throw new Error(result.message || '退出登录失败')
        }
    } catch (error) {
        // 即使API调用失败，也询问用户是否要清除本地登录状态
        if (confirm(`调用退出登录接口失败: ${error.message}\n\n是否仍要清除本地登录状态？`)) {
            // 清除本地登录状态和用户信息
            window.Application.PluginStorage.setItem("tianji_logged_in", false)
            window.Application.PluginStorage.setItem("tianji_token", "")
            window.Application.PluginStorage.setItem("tianji_username", "")
            window.Application.PluginStorage.setItem("tianji_nickname", "")
            window.Application.PluginStorage.setItem("tianji_avatar", "")
            window.Application.PluginStorage.setItem("tianji_user_id", "")
            window.Application.PluginStorage.setItem("tianji_role_name", "")
            window.Application.PluginStorage.setItem("tianji_login_time", "")
            window.Application.PluginStorage.setItem("tianji_user_info", "")

            alert("已清除本地登录状态")
        }
    }
}

//这些函数是给wps客户端调用的
export default {
    OnAddinLoad,
    OnAction,
    GetImage,
    OnGetEnabled,
    OnGetVisible,
    OnGetLabel,
    OnNewDocumentApiEvent
};
